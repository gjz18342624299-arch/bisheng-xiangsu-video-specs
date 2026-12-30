---
name: xiangsu-lab-oral-video
description: >-
  项素实验室（DataElem Lab）口播实操类视频全流程 Skill。适用于开源项目演示、AI 效率工具测评、零基础保姆级教程等录屏口播视频的脚本撰写、ASR 与 Non-VAD 剪辑、4 级气口收紧、Remotion 帧级工程、防重影平滑运镜、冷启动钩子、项素实验室片头片尾拼接、三尺寸封面生成（白底青蓝笔刷风）与教程干货向发布文案输出。
---

# 项素实验室 (DataElem Lab) · 口播类视频通用剪辑与发布 Skill

本 Skill 专用于 **项素实验室（DataElem Lab）** 账号的开源工具、AI 效率神器与零基础教程类口播视频，覆盖「脚本文案 → 帧级精剪 → 防重影运镜 → 钩子与品牌包装 → 白底青蓝三尺寸封面 → 社区发布文案」全链路。

---

## 一、环境与硬性约束（执行前必读）

1. **原始素材只读**：原始录屏文件及 `remotion-edit/public/` 下的硬链接严禁修改或覆盖。
2. **全流程落盘工作盘（避开 C 盘）**：所有脚本、FFmpeg、Node/Remotion 必须强制指定工作盘临时目录：
   - `TEMP=<项目根目录>\temp`、`TMP=<项目根目录>\temp`
   - `NPM_CONFIG_CACHE=<项目根目录>\.npm-cache`、`NODE_COMPILE_CACHE=<项目根目录>\temp\node-compile-cache`
3. **FFmpeg / FFprobe 二进制**：Windows 下优先使用剪映自带 `ffmpeg.exe` / `ffprobe.exe`（`%LOCALAPPDATA%\JianyingPro\Apps\<version>\`），避免 `@remotion/compositor` 内置 `ffmpeg.exe` 出现 `0xC0000142` DLL 错误。
4. **Windows 中文路径与 OpenCV**：使用 `ffmpeg -f rawvideo -pix_fmt bgr24 pipe:1` → Python/NumPy/OpenCV → `ffmpeg -f rawvideo -pix_fmt bgr24 -i pipe:0` 管道流，或用 `PIL.Image` 读写静态图。
5. **Whisper 运行兼容**：精简 Python 环境调用 `faster_whisper` 前需先 `sys.modules['av'] = types.ModuleType('av')` 并通过 `wave` 读取 `.wav`。

---

## 二、七步标准剪辑工作流 (SOP)

### Step 1：素材盘点、只读挂载与转写（ASR + Non-VAD 补检）
1. 建立 `work/`、`temp/`、`remotion-edit/`、`out/` 目录，将原片硬链接至 `remotion-edit/public/part*.mp4`。
2. 导出 `16kHz` 单声道 `.wav`，运行 `faster-whisper` 生成逐字时间戳 JSON/TXT。
3. 对长停顿边缘或短促词句使用 `vad_filter=False` 复检，防止吞字。

### Step 2：口播台词精剪与 4 级气口收紧
1. **台词删改原则**（对照真实录制口播脚本）：
   - 重复试说保留**最后一遍、最流畅完整**版本；删净脱稿暖场废话、口癖与半截句；截断已被下一段重录覆盖的冗余尾部；安装/加载等待仅留 `0.8s–1.2s` 过渡。
2. **声学谷底对齐**：扫描 `10ms` RMS 能量包络对齐静音谷底，清辅音/鼻音收尾留 `30ms–45ms` 余量，片段首尾施加 `10ms–15ms` 音频淡入淡出。
3. **4 级气口停顿**：句内连读 `0.04s–0.07s` / 逗号换气 `0.10s–0.14s` / 句号换段 `0.16s–0.22s` / 视觉操作留白 `0.35s–0.80s`。
4. **响度统一**：`-16.0 LUFS`（`48kHz` 立体声 AAC）。

### Step 3：帧级初剪工程与 Remotion 时间线
- 输出 `work/edit-plan.json`、`work/delete-audit.json` 与同名 UTF-8 `.srt`；构建 `remotion-edit/src/Root.tsx`（`<Series.Sequence name="...">` + `tsc --noEmit` 校验）；渲染初剪成片并保留基准音轨 `audio_hash`。

### Step 4：防重影平滑运镜与左下角悬浮人像
> 详细算法与参数见 [technical-specs.md](./references/technical-specs.md)。
- **70%+ 原生 `1.0x` 全景**，仅在终端代码/小字配置/手机端细节推近（`1.25x–1.65x`），先抽帧实测 UI 坐标，严禁盲猜。
- 统一使用 `cubic-bezier(0.22, 1.0, 0.36, 1.0)` 缓动。
- 缩放前用**单列垂直条带 85 分位数算法**擦除底图原人像与阴影，再叠加未缩放 `1.0x` 圆形人像；音频直接 `-c:a copy` 复用。

### Step 5：冷启动钩子 (Hook) 与项素实验室片头片尾包装
1. **两种 Hook 模板**（可先出 `25s` 试看版）：
   - **方案一（结果四连击）**：截取 4–6 个最吸睛的效果/交互高光（每段 `1.3s–4.4s`），`3 帧` Lead-in + `6 帧` 定格 + `9 帧` 淡出至 `3 帧` 黑场 + `5 帧` 淡入正片。
   - **方案二（金句暴击 + 四连实操混剪）**：片尾金句原声作主音轨，画面混剪 4 组高燃实操镜头。
2. **项素实验室内置片头片尾素材（`1920×1080 @ 60fps`）**：
   - 片头（`4.0s`）：[`resources/dataelemlab-intro-4s-beat-final-v4.mp4`](./resources/dataelemlab-intro-4s-beat-final-v4.mp4)
   - 片尾（`2.5s`）：[`resources/dataelemlab-outro-2.5s.mp4`](./resources/dataelemlab-outro-2.5s.mp4)
   - 拼接前需转码匹配正片分辨率与 `30fps`（`scale/pad + fps=30 + 48kHz AAC + timescale=30000`），并顺延 `.srt` 字幕时间轴。

### Step 6：全自动交付校验与版本归档
- `ffprobe` 逐流校验（`nb_frames`、PTS 单调等步长、`start_pts == 0`、音画差 `< 1ms`）、`audio_hash` 一致、`ffmpeg -xerror -err_detect explode -f null -` 零报错解码、接触表视觉终检、原子替换发布；迭代前备份至 `out/v<N>_backup/`。

---

## 三、真人出镜 4K 深度包装规范（Clean Studio 白绿体系 + 一鱼三吃）

> 当制作 **真人白墙实拍出镜 + 工具/网页演示** 类 4K 口播视频（如《2026 年终自我剖析》《2027 新岁求签》三平台版）时，强制采用本规范以固定频道视觉样式。
> - 完整规范文档：[live-action-4k-packaging.md](./references/live-action-4k-packaging.md)
> - 视觉基准参考图：[`examples/xiangsu-4k-ref-annual.jpg`](./examples/xiangsu-4k-ref-annual.jpg)、[`examples/xiangsu-4k-ref-luckydraw.jpg`](./examples/xiangsu-4k-ref-luckydraw.jpg)
> - 可复用 Remotion 组件：[`templates/XiangsuKineticKit.tsx`](./templates/XiangsuKineticKit.tsx)（白绿液态玻璃组件）、[`templates/XiangsuCursorKit.tsx`](./templates/XiangsuCursorKit.tsx)（丝滑录屏光标与克制涟漪）
> - 核心自动化脚本：[`scripts/remake_v4_mattes.py`](./scripts/remake_v4_mattes.py)（白墙人物 Alpha 抠像）、[`scripts/build_v2_tight_speech.py`](./scripts/build_v2_tight_speech.py)（零停顿精剪）、[`scripts/render_inc4k_example.ps1`](./scripts/render_inc4k_example.ps1)（局部增量 4K 热更）、[`scripts/render_multiplatform_example.ps1`](./scripts/render_multiplatform_example.ps1)（一鱼三吃多平台复用）

### 核心固定样式速查
1. **美学与色彩**：Zero Black（零黑场），薄荷绿主色 `#14C99B / #2DE2B2 / #0B8E6C` + 科技蓝 `#0550E6` + 深墨字 `#0F172A` + B 幕浅灰画布 `#FAFBFC → #EFF3F8`；本地阻塞加载 `DouyinSansBold` + `NotoSansSC-VF`。
2. **A/B 双幕四层景深**：
   - 全片结构：`Hook (25–30s) → 4s 无叮响品牌片头 → Body 演示 → 2.5s 品牌片尾`。
   - A 幕（实拍）：原生 4K 底片（微呼吸 `1.0→1.028`）→ 脑后 Option F 7 层薄荷绿 3D 立体字/双手机（`z=20`，向内收拢至双肩后）→ 前景人物 VP9 Alpha 抠像（`z=28`）→ 胸口实心徽章/顶栏/字幕（`z=85~96`）。
   - B 幕（全宽 Keynote）：全宽白卡 + 左下角 `210×210px` 圆形悬浮人像 PiP（白边 + 薄荷绿光环 + 正弦微浮）；演示软件/官网一律使用真实 60fps 录屏或官方真实截图，3D 运镜保持扁平高可读（`rotateX ≤ 3.5°`, `rotateY ≤ ±5°`）。
3. **常驻 UI（逻辑 1080p，`--scale=2` 渲染真 4K）**：左上角 `DataelemLab · 项素实验室` 品牌胶囊 + 右上角 4 段独立进度条 + 底部 `44px` 单行白底薄荷绿竖条胶囊字幕（**严禁在视频上使用 `backdrop-filter`** 防闪烁，改用 `rgba(255,255,255,0.96)`）。
4. **音频与三轨混音**：10ms RMS 零停顿精剪 + 6 类帧级音效（`impact / whoosh / pop / card / ding / sparkle`, `+1.5dB`）+ BGM（`-13.8dB`，侧链压限 `threshold=0.06:ratio=1.6`）+ 终版 `-16 LUFS`。
5. **一鱼三吃与 4K 色彩红线**：共享通用中段 `Body`，仅叠右上角 `1340×192px` 章节条补丁与小红书 `3840×240px` 防限流字幕条补丁（`CS/CC`, `DS/QW/DB`）；JPEG 序列合成必须强制 `scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p` 防止肤色发暗；修片一律走 `--frames=start-end` 增量渲染 + `-c:a copy`。

---

## 四、项素实验室封面生图规范（必出 `3:4` / `4:3` / `16:9`）

> 详细规范见 [cover-design-rules.md](./references/cover-design-rules.md)，参考案例见 [`examples/cover-xiangsu-lab-3x4.jpg`](./examples/cover-xiangsu-lab-3x4.jpg)。

- 每次必须输出 **`3:4`、`4:3`、`16:9`** 三种比例，横版按安全区重新排版（不机械裁切）。
- 统一采用明亮纯白/浅灰底色 + 青蓝色喷溅笔刷 + 右上角双圆角胶囊标签（如 `已开源` / `AI零基础教程`）+ 微倾斜黑蓝渐变粗斜体主标 + 多端真实截图斜放 + 居中偏下白边互动人物抠图。

---

## 四、项素实验室文案输出规范

> 详细脚本、封面与多平台发布文案模板见 [copywriting-rules.md](./references/copywriting-rules.md)。

- 覆盖**口播录制脚本**（操作步骤表 + 可复制命令/Prompt + 朋友安利感口语台词）、**封面高点击短文案**及**小红书/B站/视频号发布文案**（含置顶评论引导与开源仓库联动）。
