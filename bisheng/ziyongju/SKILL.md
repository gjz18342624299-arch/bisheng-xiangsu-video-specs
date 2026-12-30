---
name: bisheng-ziyongju-video
description: >-
  BISHENG「自用局」真人出镜横屏 4K 口播深度包装全流程 Skill（基于《120 万下载的 DSH 改企业版只需 3 步》V18 终版沉淀）。适用于 BISHENG 官方「自用局」系列真人实拍口播视频的 ASR 零停顿精剪、补拍无缝插帧、HLG 转 BT.709 色彩管线、RVM 前景人像抠像（脑后 3D 景深大字）、A/B 双幕混合视觉包装（全屏口播四层景深 + 浅色瑞士网格 Keynote 动效页 + 右下角 198px 圆形画中画 + 顶部 68px 实时章节进度条）、58px 逐字锁定字幕、6 类帧级音效与三轨混音、4K 序列帧局部增量渲染、零漂移拼接验收及四平台极简发布文案输出。
---

# BISHENG 自用局 · 真人出镜 4K 口播视觉包装全流程 Skill

本 Skill 沉淀自 BISHENG 自用局首期定稿成片（`DSH改造成企业版_完整成片_V18_4K终版.mp4`，`3840×2160 @ 30fps`，`177.53s / 5326 帧`，`48kHz 立体声 AAC 192kbps`），作为后续所有 **BISHENG 自用局** 真人出镜口播视频的统一制作与包装规范。

> **与其他 BISHENG 视频 Skill 的分工边界**：
> - `bisheng-ziyongju-video`（本 Skill）：**横屏 16:9 / 4K 真人实拍口播 + A/B 双幕深度 Remotion 包装**（BISHENG 自用局系列）。
> - `bisheng-oral-video`：横屏录屏实操口播（以电脑录屏为主画面 + 左下角圆形人像 + 防重影运镜）。
> - `bisheng-case-video`：竖屏 ToB 标杆客户案例（配音空镜或嘉宾访谈 + 剪映原生草稿）。

---

## 一、环境与工程铁律（执行前必读）

1. **原始素材只读**：原始相机 `.mov` 录屏与口播文件严禁就地覆盖；所有中间文件落盘至 `<项目根目录>\work\<slug>\` 与 `<项目根目录>\temp\`。
2. **临时与缓存强制落工作盘（避开 C 盘）**：所有 PowerShell / Node / Remotion 命令前必须设置：
   ```powershell
   $env:TEMP = 'd:\官号口播视频\temp'
   $env:TMP = 'd:\官号口播视频\temp'
   $env:NPM_CONFIG_CACHE = 'd:\官号口播视频\.npm-cache'
   $env:NODE_COMPILE_CACHE = 'd:\官号口播视频\temp\node-compile-cache'
   ```
3. **色彩管线（iPhone/相机 HLG HDR → SDR BT.709）**：实拍 HLG 素材转码时统一走 `libplacebo=tonemapping=auto:colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,fps=30,format=yuv420p`，并在封装参数中显式写入 `-color_primaries bt709 -color_trc bt709 -colorspace bt709`。
4. **帧与采样零漂移锁定**：30fps 视频与 48kHz 音频严格按 **`exactSamples = nFrames * 1600`** 裁切与补齐（`atrim=start_sample=0:end_sample=${exactSamples},apad=whole_len=${exactSamples}`），视频轨统一 `-video_track_timescale 30000`，彻底杜绝多段拼接音画漂移。
5. **1080p 设计 + 4K 渲染**：Remotion 画布以 `1920×1080 @ 30fps` 编写所有排版与动效，终版通过 `--sequence --scale=2 --image-format=jpeg --jpeg-quality=94` 输出真 `3840×2160` 4K 序列帧，再由 FFmpeg `libx264 -crf 16 -preset medium` 编码封装。

---

## 二、七步标准工作流 (SOP)

### Step 1：ASR 逐字转写、零停顿精剪与补拍插帧
> 详细算法与参数见 [audio-render-pipeline.md](./references/audio-render-pipeline.md)。
1. 对主拍与补拍素材导出 `16kHz` 单声道 WAV，生成字级时间戳 JSON。
2. **停顿与口癖清理**：
   - 停顿阈值 `PAUSE_THRESHOLD = 0.25s`，气口两侧各保留 `BREATH_HALF = 0.025s`（单次气口压缩至 `~0.05s`，节奏紧促不生硬）。
   - 手动配置 `STUMBLE_CUTS` 切除口误/吞字，片段首尾各加 `12ms` 淡入淡出（`afade=d=0.012`）防爆音。
3. **补拍无缝拼接**：补拍段（如开场重写或中段补充）独立转码为同等 `30fps / BT.709 / 48kHz PCM`，按 `nFrames * 1600` 锁齐采样后插入母版，并同步生成唯一时间轴映射文件 `src/<slug>_cues.json`（含所有视觉触发帧 `f*` 与逐字字幕数组 `subs: [startFrame, endFrame, text][]`）。
4. **母版输出**：生成 `public/<slug>/aroll_full_master.mp4`（含标准化 `-16 LUFS` 人声）供 Remotion `OffthreadVideo` 读取。

### Step 2：RVM 人像前景抠像（脑后 3D 景深）
> 复用模板脚本：[matte_speaker_rvm.py](./scripts/matte_speaker_rvm.py)。
- 仅对**全屏口播段（A 幕）**执行人像抠像，避免全片无谓计算（开场段、章间过渡 Hook 段、结尾 CTA 段分别输出独立 `.webm`）。
- 使用 ONNX Runtime + `rvm_mobilenetv3_fp32.onnx`（`downsample_ratio = 0.25`，优先 `CUDAExecutionProvider` / `DmlExecutionProvider`），Alpha 锐化公式：`alpha = clip((pha - 0.04) / 0.92, 0, 1)`。
- 编码为带透明通道的 VP9 WebM（`libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -crf 24 -deadline realtime -cpu-used 5`），放入 `public/<slug>/`。

### Step 3：A/B 双幕混合视觉包装（Remotion 核心结构）
> 完整设计 Token、坐标与组件代码规范见 [visual-design-system.md](./references/visual-design-system.md)。

全片在 **A 幕（全屏口播 + 四层景深花字）** 与 **B 幕（浅色瑞士网格 Keynote 动效页 + 右下角圆形 PiP）** 之间按节奏切换：

1. **A 幕 · 全屏口播四层景深堆叠**（用于开场钩子、章节过渡 Hook、结尾品牌与 CTA）：
   - `zIndex 1`：全屏口播底片（`speakerZoom` 缓慢推进 `1.05 → 1.13`，`transformOrigin: '50% 34%'`）。
   - `zIndex 10`：**人像背后**的左右对称大字与玻璃卡片：
     - 左右超大立体字：`ZCOOLKuHei`（站酷酷黑），`fontSize 245–275px`（纯英文词可用 `DouyinSansBold` + `scaleY` 拉伸或胶囊徽章变体），`18px` 纯白描边 + 深蓝投影（`sgTeal #10A89B` / `sgBlue #165CE6` 蓝青撞色），左右对称 `perspective(680px) rotateY(±18~20deg)` 3D 透视贴墙。
     - 左右对称玻璃要点卡（如「纯内网只是前提」浅色卡 vs「真正敢用·管得住」深蓝卡，宽度 `560px`，紧贴左右 `56px`）。
     - 结尾官网 CTA：左墙大字（「免费/体验」）+ 右墙深色磨砂浏览器地址栏打字机动效卡片（`https://bisheng.ai` 逐字键入 → `Enter ↵` 变 `✓ 访问` → 顶部青蓝进度条加载 → 弹出官网免费体验与预约 CTA）。
   - `zIndex 20`：RVM 透明前景人像（与底层完全一致的 `speakerZoom` 与 `transformOrigin`），让人像自然压在 `zIndex 10` 大字与卡片之上，形成真实 3D 景深。
   - `zIndex 25`：**胸前居中前景大字**（仅用于最核心的里程碑数字或品牌名，如 `120万+`、`BISHENG 3.0`，配上方深蓝绿边胶囊标签 + `185–260px` 抖音美好体白描边大字，位于 `bottom: 138–145px` 胸口视觉重心，不遮挡面部与字幕）。

2. **B 幕 · 浅色瑞士网格 Keynote 动效页**（用于前情卡片、核心三步拆解、全片总结清单一览）：
   - **底色与氛围**：浅灰蓝底 `#F4F7FC` + 两个缓慢漂移的柔光径向渐变球（蓝 `rgba(5,80,230,0.08)` / 青 `rgba(16,168,155,0.09)`）+ `56×56px` 缓慢平移的 `1px` 建筑蓝图网格。
   - **微运镜 `sceneCam`**：每个知识场景自带轻微推拉与水平滑移（`scale: 1.04 → 1.0 → 1.035`，`x: ±14px`），避免静态 PPT 感。
   - **统一页头 `SectionHeader`**：左侧 `10×66px` 青蓝竖向渐变条 + `Consolas` 英文分类码（如 `STEP 01 // IDENTITY & DATA BOUNDARY`）+ `54px` 抖音美好体标题；右侧深蓝圆角胶囊金句徽章（`#0F1D3A` 底 + `#39E5B8` 亮青字）。
   - **内容卡规范**：`GLASS_CARD`（`rgba(255,255,255,0.94)`、`borderRadius: 28`、`2px solid #CBD8EE`），按场景灵活采用 **2×2 四卡网格**（无多余编号，高亮聚焦当前讲解卡，全部讲完后全亮脉冲）、**左右双栏对比/拓扑动画**、**三拍递进动效**、**三列总结清单**；结尾总览卡与相机冻结前自动淡出 PiP，避免穿帮。
   - **右下角悬浮圆形画中画（PiP）**：`198×198px` 正圆，位于 `right: 32, bottom: 92, zIndex: 35`，`5px` 白边 + `3px #10A89B` 外环 + 柔和阴影；右下角卡片与底部状态条预留 `padRight: 175–210px` 避让空间，绝不被圆像遮挡。

3. **全局锁定 UI（A/B 幕全程常驻）**：
   - **顶部 `68px` 品牌与实时章节进度条**（`zIndex: 40`）：始终保持浅色磨砂白底 `rgba(255,255,255,0.92)`，左侧 `bisheng-logo.png`（高 `32px`）+ 分隔线 + 专题短标题；右侧 3 个等宽 `196px` 章节条（实时插值计算 `0% → 100%`，当前章 `#0550E6` 高亮填充青蓝渐变条）。
   - **底部 `58px` 逐字锁定字幕**（`zIndex: 40`）：底部 `132px` 透明至深蓝 `0.52` 渐变压暗衬底 + 居中 `58px` 白色 `DouyinSansBold` + `5px 6px 8px rgba(11,22,40,0.94)` 阴影，100% 逐字贴合口播。

### Step 4：音频去混响、6 类精准音效与三轨混音
> 详细混音公式与 SFX 映射表见 [audio-render-pipeline.md](./references/audio-render-pipeline.md)，脚本模板见 [build_sfx_track.mjs](./scripts/build_sfx_track.mjs)。
- **干声处理**：`highpass=f=80` 切低频嗡嗡声 → 必要时对补拍/空旷房间音频做去混响（dereverb）→ 统一 `loudnorm=I=-16:TP=-1.5:LRA=7`。
- **内置 6 类音效库**（已打包至 [`resources/`](./resources/)）：
  - `sfx_impact.wav`（`-10 dB`）：开场巨字、切回全屏口播、品牌大字重击
  - `sfx_whoosh.wav`（`-10~-11 dB`）：切入/切换 B 幕 Keynote 场景
  - `sfx_pop.wav`（`-8~-10 dB`）：三连痛点/短词快速弹出
  - `sfx_card.wav`（`-10 dB`）：单张玻璃卡片/功能项弹入
  - `sfx_sparkle.wav`（`-9~-10 dB`）：核心数字里程碑（`120万+`）、闭环完成、官网 CTA
  - `sfx_ding.wav`（`-9~-10 dB`）：重点强调（如「第三步最关键」、加密审计亮点）
- **三轨混音**：人声干声（`-16 LUFS`）+ 帧级延迟对齐的 SFX 轨 + 循环背景音乐（BISHENG 标准 `04_正片背景音乐_727.mp3`，`-16.5 dB`，开场 `0.15s` 淡入、结尾 `0.35s` 淡出），总限幅 `alimiter=limit=0.95`，并严格锁齐 `totalSamples`。

### Step 5：4K 序列帧渲染与局部增量迭代
> 复用模板脚本：[render_4k_sequence.ps1](./scripts/render_4k_sequence.ps1)。
- 全片首次渲染或局部修订（如仅重做开场或单一步骤）均采用 **分段序列帧复用**：未改动帧直接 `Copy-Item` 复用上一版 4K 序列帧或无损 `-c:v copy` 复用分段 `p*_v.mp4` + `p*_a.wav`，只重新渲染修改的帧区间，大幅缩短 4K 迭代耗时。
- 渲染命令标准：`npx remotion render <bundle> <CompId> <seqDir> --sequence --frames=<s>-<e> --scale=2 --image-format=jpeg --jpeg-quality=94 --concurrency=6 --log=warn`。
- 视频编码标准：`libx264 -crf 16 -preset medium -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -video_track_timescale 30000`；最终封装加 `-movflags +faststart`，音频 `aac -b:a 192k -ar 48000 -ac 2`。

### Step 6：全自动交付验收
每次输出终版 `out/<主题>_完整成片_V<N>_4K终版.mp4` 后必须执行：
1. `ffprobe` 核验：`3840×2160`、`30/1 fps`、`48000Hz 2ch`、视频总时长与音频总时长偏差 `< 0.04s`。
2. `ffmpeg -v error -xerror -err_detect explode -i <out.mp4> -f null -` 零报错全帧解码。
3. 视觉抽帧终检：核查开场脑后抠像边缘、胸前大字不压字幕、B 幕右下角 PiP 不遮挡文字、章节进度条平滑递增、结尾 `bisheng.ai` 卡片完整无裁切。

### Step 7：封面与四平台极简发布文案
> 完整模板见 [copywriting-and-cover.md](./references/copywriting-and-cover.md)。
- **封面**：按需输出 `3:4`、`4:3`、`16:9` 三比例封面，突出「BISHENG 自用局」系列标识、高对比主标、数字视觉锤与透明抠图人像。
- **四平台文案**：一次性交付 **微信视频号（含 6–16 字短标题）、抖音、小红书、B 站** 极简定版文案，并附统一 **置顶评论**（`BISHENG 毕昇` 开源 AgentOps 平台 + `bisheng.ai` 官网引导 + FDE 架构评估与私有化部署私信转化）。

---

## 三、内置资源与参考目录

- **视觉与动效设计系统**：[references/visual-design-system.md](./references/visual-design-system.md)
- **音视频工程、抠像与 4K 渲染管线**：[references/audio-render-pipeline.md](./references/audio-render-pipeline.md)
- **四平台文案与封面规范**：[references/copywriting-and-cover.md](./references/copywriting-and-cover.md)
- **可复用脚本模板**：
  - [scripts/matte_speaker_rvm.py](./scripts/matte_speaker_rvm.py)（RVM ONNX 透明前景抠像）
  - [scripts/build_sfx_track.mjs](./scripts/build_sfx_track.mjs)（帧级 SFX 轨道合成）
  - [scripts/render_4k_sequence.ps1](./scripts/render_4k_sequence.ps1)（4K 序列帧增量渲染 + 零漂移拼接 + 验收）
- **内置轻量品牌与音效资产**（[`resources/`](./resources/)）：
  - 品牌 Logo：`bisheng-logo.png`、`bisheng-logo.svg`、`bisheng-logo-white.svg`
  - 字体：`zcool-kuhei.ttf`（站酷酷黑）、`douyin.css`（抖音美好体 `DouyinSansBold`）
  - 6 类标准音效：`sfx_impact.wav`、`sfx_whoosh.wav`、`sfx_pop.wav`、`sfx_card.wav`、`sfx_sparkle.wav`、`sfx_ding.wav`
