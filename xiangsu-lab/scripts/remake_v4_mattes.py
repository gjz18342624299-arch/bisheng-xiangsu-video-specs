import argparse, subprocess, sys, time
import cv2
import numpy as np

def make_matte(src_mp4, out_webm, start_sec=0.0, dur_sec=None):
    t0 = time.time()
    W, H, FPS = 1280, 720, 30
    dec_cmd = ['ffmpeg', '-v', 'error']
    if start_sec > 0:
        dec_cmd += ['-ss', f'{start_sec:.3f}']
    dec_cmd += ['-i', src_mp4]
    if dur_sec is not None:
        dec_cmd += ['-t', f'{dur_sec:.3f}']
    dec_cmd += [
        '-vf', f'scale={W}:{H}:flags=lanczos',
        '-f', 'rawvideo', '-pix_fmt', 'bgr24', 'pipe:1'
    ]
    enc_cmd = [
        'ffmpeg', '-y', '-v', 'error',
        '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS),
        '-i', 'pipe:0',
        '-vf', 'scale=in_color_matrix=bt709:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuva420p',
        '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
        '-auto-alt-ref', '0', '-crf', '22', '-b:v', '0',
        '-deadline', 'realtime', '-cpu-used', '6',
        out_webm
    ]
    dec = subprocess.Popen(dec_cmd, stdout=subprocess.PIPE)
    enc = subprocess.Popen(enc_cmd, stdin=subprocess.PIPE)

    frame_bytes = W * H * 3
    count = 0
    kernel_close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    kernel_open = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))

    while True:
        raw = dec.stdout.read(frame_bytes)
        if len(raw) < frame_bytes:
            break
        bgr = np.frombuffer(raw, dtype=np.uint8).reshape((H, W, 3))
        hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
        s = hsv[:, :, 1]
        v = hsv[:, :, 2]

        # White/grey studio wall including lower-left wall shadow (v > 115, s < 42)
        is_wall = ((v > 115) & (s < 42)).astype(np.uint8) * 255
        # FloodFill from border seeds so enclosed bright spots inside speaker stay opaque
        ff = is_wall.copy()
        mask = np.zeros((H + 2, W + 2), np.uint8)
        for seed in [(5, 5), (W - 6, 5), (5, H // 2), (W - 6, H // 2), (5, H - 15), (W - 6, H - 15), (W // 2, 5)]:
            if ff[seed[1], seed[0]] == 255:
                cv2.floodFill(ff, mask, seed, 128)
        bg = (ff == 128).astype(np.uint8) * 255
        # Hard clear far left/right pure wall strips so zero residual seam ever shows
        bg[:, :int(W * 0.22)] = np.maximum(bg[:, :int(W * 0.22)], ((v[:, :int(W * 0.22)] > 95) & (s[:, :int(W * 0.22)] < 48)).astype(np.uint8) * 255)
        bg[:, int(W * 0.78):] = np.maximum(bg[:, int(W * 0.78):], ((v[:, int(W * 0.78):] > 95) & (s[:, int(W * 0.78):] < 48)).astype(np.uint8) * 255)

        fg = 255 - bg
        fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, kernel_close)
        fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, kernel_open)
        # Keep only largest connected component (speaker) + soften edges by 1px
        num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
        if num_labels > 1:
            largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
            fg = ((labels == largest).astype(np.uint8)) * 255
        alpha = cv2.GaussianBlur(fg, (5, 5), 0)
        # Kill any faint residual fog < 18
        alpha[alpha < 18] = 0

        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        rgba = np.dstack([rgb, alpha])
        enc.stdin.write(rgba.tobytes())
        count += 1

    dec.stdout.close()
    enc.stdin.close()
    dec.wait()
    enc.wait()
    if enc.returncode != 0:
        raise RuntimeError(f'Encode failed rc={enc.returncode}')
    print(f'DONE {out_webm}: {count} frames in {time.time()-t0:.1f}s')

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--start', type=float, default=0.0)
    ap.add_argument('--dur', type=float, default=None)
    args = ap.parse_args()
    make_matte(args.src, args.out, args.start, args.dur)
