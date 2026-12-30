# BISHENG 自用局 · 音视频工程、RVM 抠像与 4K 渲染管线

---

## 一、实拍素材转码与零停顿精剪（Zero-Drift A-Roll）

### 1. HLG HDR → SDR BT.709 统一滤镜
iPhone / 相机实拍的 HLG 10-bit `.mov` 必须统一色彩空间后再进 Remotion，避免过曝发灰或色偏：
```text
libplacebo=tonemapping=auto:colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,fps=30,format=yuv420p
```
封装参数强制锁定：
```text
-color_primaries bt709 -color_trc bt709 -colorspace bt709 -video_track_timescale 30000
```

### 2. 停顿压缩与精确采样锁定
- **停顿裁切**：基于字级 ASR 时间戳，凡间隔 `>= 0.25s` 的静音段，向内各留 `0.025s` 气口余量后切除；口误段由 `STUMBLE_CUTS` 精准切除。
- **零漂移公式**：每个片段先计算整数帧数 `nFrames = Math.max(1, Math.round((end - start) * 30))`，再推导：
  - `exactDur = nFrames / 30`
  - `exactSamples = nFrames * 1600`（`48000Hz / 30fps = 1600 samples/frame`）
- **单段音轨滤镜链**：
  ```text
  atrim=start=<fineSeek>,asetpts=PTS-STARTPTS,
  aresample=48000,aformat=channel_layouts=stereo,
  atrim=start_sample=0:end_sample=<exactSamples>,apad=whole_len=<exactSamples>,
  highpass=f=80,volume=<gain>dB,alimiter=limit=0.92:attack=5:release=50,
  afade=t=in:st=0:d=0.012,afade=t=out:st=<exactDur-0.012>:d=0.012
  ```
- **合并后干声标准化**：
  - 若实拍房间有回声（如会议室补拍），先对合并后的干声做轻度去混响（dereverb），再统一响度至 `-16 LUFS`：
    ```text
    loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000,atrim=start_sample=0:end_sample=<totalSamples>,apad=whole_len=<totalSamples>
    ```

---

## 二、RVM 透明前景人像抠像规范

> 完整脚本见 [`scripts/matte_speaker_rvm.py`](../scripts/matte_speaker_rvm.py)。

- **模型**：`rvm_mobilenetv3_fp32.onnx`（Robust Video Matting，循环隐状态 `r1i..r4i` 保持时序连贯，边缘无闪烁）。
- **推理参数**：
  - 分辨率 `1920×1080 @ 30fps`，`downsample_ratio = 0.25`。
  - Alpha 清理：`alpha = np.clip((pha[0, 0] - 0.04) / 0.92, 0.0, 1.0)`（压掉背景微弱残影，保留发丝与衣领柔边）。
- **编码输出**：VP9 带 Alpha 通道 WebM：
  ```text
  -c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -crf 24 -b:v 0 -deadline realtime -cpu-used 5
  ```
- **分段策略**：只对 A 幕全屏人像区间抠像（如 `fg_opening.webm`、`fg_hook1.webm`、`fg_hook2.webm`、`fg_closing.webm`），在 Remotion 中用 `<Sequence from={...} durationInFrames={...} layout="none">` 精准挂载。

---

## 三、6 类精准音效（SFX）与三轨混音

> 完整脚本见 [`scripts/build_sfx_track.mjs`](../scripts/build_sfx_track.mjs)，音效文件已内置于 [`resources/`](../resources/)。

| 音效文件 | 推荐增益 | 触发场景 |
| :--- | :--- | :--- |
| `sfx_impact.wav` | `-9 ~ -10 dB` | 开场巨字入场、B 幕切回全屏口播、品牌大字重击 |
| `sfx_whoosh.wav` | `-10 ~ -11 dB` | 切换 B 幕 Keynote 场景、大段转场 |
| `sfx_pop.wav` | `-8 ~ -10 dB` | 三连痛点词、短词快闪弹出 |
| `sfx_card.wav` | `-10 dB` | 玻璃卡片、功能项、四卡网格逐张弹入 |
| `sfx_sparkle.wav` | `-9 ~ -10 dB` | 核心数据里程碑（`120万+`）、闭环完成、结尾官网 CTA |
| `sfx_ding.wav` | `-9 ~ -10 dB` | 关键结论高亮、重点提醒徽章 |

### 三轨混音公式（人声 + SFX + BGM）
- **标准 BGM**：`D:\TOB案例视频\BISHENG案例包装标准包\02_片尾与音频\04_正片背景音乐_727.mp3`（`-stream_loop -1` 循环铺底）。
- **BGM 增益与淡入淡出**：`volume=-16.5dB,afade=t=in:st=0:d=0.15,afade=t=out:st=<totalSec-0.35>:d=0.35`。
- **三轨合并**：
  ```text
  [v][s][b]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95,
  atrim=start_sample=0:end_sample=<totalSamples>,apad=whole_len=<totalSamples>[aout]
  ```
- **注意**：必须使用 `normalize=0`（禁止 FFmpeg `amix` 自动把每轨衰减 `1/3` 导致整体偏轻）。

---

## 四、4K 序列帧局部增量渲染与零漂移拼接

> 完整脚本见 [`scripts/render_4k_sequence.ps1`](../scripts/render_4k_sequence.ps1)。

1. **打包一次，按需局部渲染**：
   - 使用 `npx remotion bundle` 输出静态 bundle 至 `temp/<slug>-bundle`。
   - 渲染 4K 序列帧：`npx remotion render <bundle> <CompId> <seqDir> --sequence --frames=<s>-<e> --scale=2 --image-format=jpeg --jpeg-quality=94 --concurrency=6 --log=warn`。
   - **增量复用**：若仅修改开场人像或某一段卡片，未改帧直接从上一版 `seqDir` 拷贝 `element-*.jpeg`；未改大段直接复用上一版的 `p*_v.mp4` + `p*_a.wav`，避免每次重渲全片 5000+ 帧 4K。
2. **分段编码参数**：
   ```powershell
   ffmpeg -y -v error -framerate 30 -start_number 0 -i "$seqDir\element-%03d.jpeg" `
     -frames:v $nFrames -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p `
     -color_primaries bt709 -color_trc bt709 -colorspace bt709 `
     -video_track_timescale 30000 $outMp4
   ```
3. **无损拼接成片**：
   - 视频轨 `v_concat.txt` 用 `-c:v copy`，音频轨 `a_concat.txt`（全部为无压缩 `pcm_s16le 48kHz 2ch WAV`）在最终一步统一编码为 `-c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart`，保证接缝零爆音、零漂移。
4. **交付强制验收**：
   ```powershell
   ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration -of default=noprint_wrappers=1 $finalOut
   ffmpeg -v error -xerror -err_detect explode -i $finalOut -f null -
   ```
   验收标准：`3840×2160`、`30/1 fps`、`48000Hz stereo`、音画时长差 `< 0.04s`、全帧解码 exit code 为 `0`。
