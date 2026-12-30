"""
BISHENG 自用局 · RVM (Robust Video Matting) 人像透明前景抠像模板
用法：
  python matte_speaker_rvm.py --model <rvm_mobilenetv3_fp32.onnx> --src <aroll_master.mp4> --out-dir <out_dir> --segments "fg_opening.webm:0:248,fg_closing.webm:550:710"
"""
import argparse
import os
import subprocess
import time
import numpy as np
import onnxruntime as ort

W, H = 1920, 1080
FPS = 30


def matte_segment(sess, src_video: str, out_dir: str, out_name: str, start_f: int, end_f: int):
    t0 = time.time()
    n_frames = end_f - start_f
    out_path = os.path.join(out_dir, out_name)
    print(f"[{out_name}] Matting frames {start_f}..{end_f} ({n_frames} frames)...", flush=True)

    dec_cmd = [
        "ffmpeg", "-v", "error",
        "-i", src_video,
        "-vf", f"trim=start_frame={start_f}:end_frame={end_f},setpts=PTS-STARTPTS,scale={W}:{H}",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1",
    ]
    enc_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "pipe:0",
        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
        "-auto-alt-ref", "0", "-crf", "24", "-b:v", "0",
        "-deadline", "realtime", "-cpu-used", "5",
        "-f", "webm", out_path,
    ]

    dec = subprocess.Popen(dec_cmd, stdout=subprocess.PIPE)
    enc = subprocess.Popen(enc_cmd, stdin=subprocess.PIPE)

    rec = [np.zeros([1, 1, 1, 1], dtype=np.float32)] * 4
    ds_ratio = np.array([0.25], dtype=np.float32)

    frame_bytes = W * H * 3
    count = 0
    while True:
        raw = dec.stdout.read(frame_bytes)
        if len(raw) < frame_bytes:
            break
        rgb = np.frombuffer(raw, dtype=np.uint8).reshape((H, W, 3))
        src = (rgb.astype(np.float32) / 255.0).transpose(2, 0, 1)[None, ...]

        _, pha, *rec = sess.run(
            [],
            {
                "src": src,
                "r1i": rec[0],
                "r2i": rec[1],
                "r3i": rec[2],
                "r4i": rec[3],
                "downsample_ratio": ds_ratio,
            },
        )
        alpha = np.clip((pha[0, 0] - 0.04) / 0.92, 0.0, 1.0)
        alpha_u8 = (alpha * 255.0 + 0.5).astype(np.uint8)

        rgba = np.empty((H, W, 4), dtype=np.uint8)
        rgba[:, :, :3] = rgb
        rgba[:, :, 3] = alpha_u8
        enc.stdin.write(rgba.tobytes())
        count += 1
        if count % 80 == 0 or count == n_frames:
            print(f"  [{out_name}] {count}/{n_frames} ({time.time() - t0:.1f}s)", flush=True)

    dec.stdout.close()
    enc.stdin.close()
    dec.wait()
    enc.wait()
    if enc.returncode != 0:
        raise RuntimeError(f"FFmpeg encode failed for {out_name}: rc={enc.returncode}")
    print(f"[{out_name}] DONE: {count} frames in {time.time() - t0:.1f}s", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", required=True, help="Path to rvm_mobilenetv3_fp32.onnx")
    ap.add_argument("--src", required=True, help="Input 30fps BT.709 A-roll master mp4")
    ap.add_argument("--out-dir", required=True, help="Output directory for VP9 alpha webm files")
    ap.add_argument("--segments", required=True, help="Comma-separated name:startFrame:endFrame list")
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    providers = ["CUDAExecutionProvider", "DmlExecutionProvider", "CPUExecutionProvider"]
    avail = ort.get_available_providers()
    use_prov = [p for p in providers if p in avail]
    print("ORT providers:", use_prov, flush=True)
    sess = ort.InferenceSession(args.model, providers=use_prov)

    for seg in args.segments.split(","):
        name, sf, ef = seg.strip().split(":")
        matte_segment(sess, args.src, args.out_dir, name, int(sf), int(ef))


if __name__ == "__main__":
    main()
