import json
import os
import subprocess
import wave
import numpy as np

RAW_WAV = r'd:\官号口播视频\work\20261228_dual\raw_16k.wav'
OUT_WAV = r'd:\官号口播视频\temp\v2_tight_check.wav'
OUT_SPANS = r'd:\官号口播视频\temp\v2_tight_spans.json'

with wave.open(RAW_WAV, 'rb') as wf:
    sr = wf.getframerate()
    raw_i16 = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16)
    raw = raw_i16.astype(np.float32) / 32768.0

win = int(sr * 0.01)  # 10ms
rms = np.array([np.sqrt(np.mean(raw[i:i+win]**2)) for i in range(0, len(raw) - win, win)])

# Carefully audited clean speech windows (all 14 retakes/stutters/sighs removed!)
# Format: (approx_start, approx_end, tight_gap_after_ms, label)
CLEAN_BLOCKS = [
    # Hook (01 奇点开场)
    (1.45, 3.68, 90, "我们可能真的正处在时代的奇点上"),
    (3.82, 7.68, 90, "2026年马上就要过去了，在明年彻底到来之前，你有没有想过一件事"),
    (8.05, 12.40, 140, "让AI翻一翻这一年你留在电脑里的痕迹，帮你做一次真正的自我剖析"),
    (17.72, 22.80, 90, "昨晚我让我们开源的桌面端Agent DSH Desktop，扫完了我今年所有的文件夹"),
    (23.08, 24.44, 130, "反过来问了我五个问题"),
    (24.78, 25.56, 70, "十分钟聊完"),
    (28.88, 33.76, 160, "它帮我把这一年的经历，还有2027的建议，都印成了这张复古电影小票"),

    # Body 2A (02 本地优势)
    (37.88, 42.42, 120, "我用的是我们开源免费的DSH Desktop，它可以直接装到你的电脑桌面上"),
    (42.75, 44.50, 70, "一方面呢，它不需要你懂代码"),
    (45.96, 47.34, 120, "也不会绑死一家的模型"),
    (50.06, 54.72, 130, "无论你平时习惯用DeepSeek、千问还是豆包，接上就可以直接聊"),
    (57.16, 61.80, 90, "另一方面像这种聊心事、自我剖析的私密对话，数据全都会留在本地"),
    (70.90, 71.95, 140, "这样你心里也踏实"),
    (87.12, 90.26, 90, "如果你电脑里攒了像日记、笔记或者这一年的文件夹"),
    (94.06, 97.88, 130, "直接指给它看，它会比你自己更要记得这一年所有的细节"),
    (103.58, 106.66, 90, "最关键的是，它不仅是陪你聊天吐一大段字"),
    (111.72, 117.56, 150, "聊完还可以直接帮你动手，把今年和明年的建议全部都做成这张能存下来的复古电影小票"),

    # Body 2B + 2C (03 五问深挖)
    (122.52, 126.26, 140, "我提前写好了一段提示词，直接放到画面里了，大家截图就可以直接使用"),
    (128.72, 130.42, 70, "这里我并没有把问题完全写死"),
    (136.68, 140.90, 90, "而是让DSH Desktop先自己翻完你指定的文件夹"),
    (141.78, 143.14, 60, "从你的真实记录里"),
    (143.82, 146.48, 120, "自己去挖掘出最值得深问的五个细节"),
    (149.84, 152.78, 120, "而且每次都会直接弹出一个交互框让你去选择"),
    (154.90, 158.22, 80, "比如它可能会突然翻出你上半年停在半路的一个念头"),
    (158.54, 159.04, 50, "或者"),
    (159.78, 162.28, 120, "点破你反复纠结了一整年的同一件事"),
    (168.76, 173.18, 140, "每个人被问到的问题都会是AI根据你自己的真实独家定制的"),

    # Body 2D (04 电影小票)
    (175.00, 180.52, 80, "五个问题聊完，AI会结合你今年真实的经历和你的回答，把你的2026总结下来"),
    (185.86, 190.22, 90, "并且给出你2027三条具体的建议，一起印成这张复古电影小票"),
    (190.50, 192.46, 150, "一键就可以存图留给未来的自己"),

    # Act 3 Closing
    (199.72, 203.62, 120, "总之呢我个人认为，人很难去跳脱出框架，靠自己来看清自己"),
    (204.00, 205.68, 80, "趁着2026还没有完全翻篇"),
    (206.02, 206.66, 40, "花10分钟"),
    (211.72, 215.12, 130, "把今年的文件夹都交给我们的DSH Desktop来聊一轮吧"),
    (215.46, 218.00, 120, "提示词和工具信息我都直接放到画面里了"),
    (218.38, 221.00, 120, "AI给出你的答案是什么呢？我们评论区来聊一聊吧"),
]

def tighten_block(t0, t1, thresh=0.013, max_internal_gap_ms=220):
    """Trim leading/trailing silence precisely and cut any internal dead silence >= max_internal_gap_ms."""
    i0 = max(0, int(round(t0 * 100)))
    i1 = min(len(rms), int(round(t1 * 100)))
    act = rms[i0:i1] >= thresh
    # Find active runs
    runs = []
    in_r = False
    s = 0
    for k, v in enumerate(act):
        if v and not in_r:
            in_r = True
            s = k
        elif not v and in_r:
            in_r = False
            runs.append([s, k])
    if in_r:
        runs.append([s, len(act)])
    if not runs:
        return [[round(t0, 3), round(t1, 3)]]

    # Merge runs with gap < max_internal_gap_ms
    gap_f = max_internal_gap_ms // 10
    merged = []
    for r in runs:
        if merged and (r[0] - merged[-1][1]) < gap_f:
            merged[-1][1] = r[1]
        else:
            merged.append(r)

    # Filter tiny <40ms clicks
    merged = [r for r in merged if (r[1] - r[0]) >= 4]
    if not merged:
        return [[round(t0, 3), round(t1, 3)]]

    spans = []
    for idx, (a, b) in enumerate(merged):
        # Pad 35ms before start, 45ms after end (for crisp unclipped consonants)
        pad_pre = 0.035 if idx == 0 else 0.025
        pad_post = 0.045 if idx == len(merged) - 1 else 0.025
        ts = max(t0, (i0 + a) * 0.01 - pad_pre)
        te = min(t1, (i0 + b) * 0.01 + pad_post)
        if spans and ts < spans[-1][1]:
            mid = (ts + spans[-1][1]) / 2.0
            spans[-1][1] = mid
            ts = mid
        spans.append([round(ts, 3), round(te, 3)])
    return spans

final_spans = []
out_chunks = []
fade_n = int(sr * 0.010)  # 10ms fade in/out to prevent clicks
cur_t = 0.0

for b_idx, (t0, t1, gap_after_ms, label) in enumerate(CLEAN_BLOCKS):
    sub_spans = tighten_block(t0, t1)
    block_start_out = cur_t
    for s_idx, (a, b) in enumerate(sub_spans):
        # Include half of desired trailing gap inside the last sub-span if safe?
        # Even cleaner: keep exact acoustic clip + tiny 10ms fade, let natural 35ms+45ms = 80ms breath act as tight gap!
        s_i = int(round(a * sr))
        e_i = int(round(b * sr))
        seg = raw[s_i:e_i].copy()
        if len(seg) > 2 * fade_n:
            seg[:fade_n] *= np.linspace(0, 1, fade_n)
            seg[-fade_n:] *= np.linspace(1, 0, fade_n)
        out_chunks.append(seg)
        dur = len(seg) / sr
        final_spans.append({
            "raw_start": a,
            "raw_end": b,
            "out_start": round(cur_t, 3),
            "out_end": round(cur_t + dur, 3),
            "block_idx": b_idx,
            "label": label,
        })
        cur_t += dur
    print(f"[{b_idx:02d}] out {block_start_out:6.2f} -> {cur_t:6.2f} ({cur_t - block_start_out:4.2f}s, {len(sub_spans)} seg) | {label}")

out_audio = np.concatenate(out_chunks)
out_i16 = np.clip(out_audio * 32767.0, -32768, 32767).astype(np.int16)

with wave.open(OUT_WAV, 'wb') as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes(out_i16.tobytes())

with open(OUT_SPANS, 'w', encoding='utf-8') as f:
    json.dump({"total_sec": round(cur_t, 3), "spans": final_spans}, f, ensure_ascii=False, indent=2)

print(f"\nDONE! Total tight duration = {cur_t:.2f}s ({len(final_spans)} spans) -> {OUT_WAV}")
