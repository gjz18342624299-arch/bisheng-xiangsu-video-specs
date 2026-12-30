# BISHENG & 项素实验室（DataElem Lab）视频包装规范库

本仓库沉淀 **项素实验室（DataElem Lab）** 与 **BISHENG（毕昇）** 两大官方视频频道的统一剪辑、4K 视觉包装、Remotion 组件模板、音视频混音管线及封面/文案标准。

核心目标：**固化频道视觉样式**，让每一次新视频制作（无论是真人出镜 4K 口播还是录屏实操演示）都能直接复用同一套高完成度包装体系，无需重复试错。

---

## 频道与目录导航

| 频道 / 系列 | 适用场景 | 视觉风格定位 | 核心文档 |
| :--- | :--- | :--- | :--- |
| **项素实验室 · 真人出镜 4K 口播** | 开源工具安利、AI 效率实操、一鱼三吃多平台分发 | **Clean Studio 浅色白绿体系（Zero Black）** + 薄荷绿 `#14C99B` + 脑后 3D 立体字 + 左下角 `210px` 圆形 PiP + 白底绿条胶囊字幕 | [live-action-4k-packaging.md](./xiangsu-lab/references/live-action-4k-packaging.md) |
| **项素实验室 · 录屏实操口播** | 全屏电脑/终端实操教程 | 70%+ 原生 1.0x 全景 + 防重影平滑运镜 + 白底青蓝三尺寸封面 | [xiangsu-lab/SKILL.md](./xiangsu-lab/SKILL.md) |
| **BISHENG 自用局 · 真人出镜 4K 口播** | 企业级 AgentOps 深度拆解、BISHENG 品牌系列 | **浅色瑞士网格 Keynote + 蓝青撞色**（`#0550E6` / `#10A89B`）+ RVM 脑后 3D 景深大字 + 右下角 `198px` 圆形 PiP + 顶部 `68px` 进度条 | [bisheng/ziyongju/SKILL.md](./bisheng/ziyongju/SKILL.md) |
| **BISHENG 官号 · 录屏实操口播** | 企业级产品演示、工作台 Walkthrough | 固定深蓝底图三尺寸封面 + 4 级气口收紧 + 防重影运镜 | [bisheng/oral-walkthrough/SKILL.md](./bisheng/oral-walkthrough/SKILL.md) |

---

## 快速复用清单

### 1. 项素实验室（`xiangsu-lab/`）
- **视觉基准参考图**：[`examples/xiangsu-4k-ref-annual.jpg`](./xiangsu-lab/examples/xiangsu-4k-ref-annual.jpg) · [`examples/xiangsu-4k-ref-luckydraw.jpg`](./xiangsu-lab/examples/xiangsu-4k-ref-luckydraw.jpg)
- **Remotion 组件**：[`templates/XiangsuKineticKit.tsx`](./xiangsu-lab/templates/XiangsuKineticKit.tsx)（白绿液态玻璃组件）、[`templates/XiangsuCursorKit.tsx`](./xiangsu-lab/templates/XiangsuCursorKit.tsx)（丝滑录屏光标与克制涟漪）
- **自动化脚本**：
  - [`scripts/remake_v4_mattes.py`](./xiangsu-lab/scripts/remake_v4_mattes.py)（白墙人物 Alpha 抠像）
  - [`scripts/build_v2_tight_speech.py`](./xiangsu-lab/scripts/build_v2_tight_speech.py)（10ms RMS 零停顿精剪）
  - [`scripts/render_inc4k_example.ps1`](./xiangsu-lab/scripts/render_inc4k_example.ps1)（真 4K 局部增量热更 + BT.709 防偏色矩阵）
  - [`scripts/render_multiplatform_example.ps1`](./xiangsu-lab/scripts/render_multiplatform_example.ps1)（抖音小站 / B站 Toy / 小红书小工具一鱼三吃复用管线）

### 2. BISHENG（`bisheng/`）
- **自用局 4K 规范**：[`bisheng/ziyongju/references/visual-design-system.md`](./bisheng/ziyongju/references/visual-design-system.md)、[`audio-render-pipeline.md`](./bisheng/ziyongju/references/audio-render-pipeline.md)
- **自用局脚本**：[`matte_speaker_rvm.py`](./bisheng/ziyongju/scripts/matte_speaker_rvm.py)（RVM ONNX 前景抠像）、[`build_sfx_track.mjs`](./bisheng/ziyongju/scripts/build_sfx_track.mjs)（6 类帧级音效轨合成）、[`render_4k_sequence.ps1`](./bisheng/ziyongju/scripts/render_4k_sequence.ps1)（4K 序列帧增量拼接）
- **官号录屏规范**：[`bisheng/oral-walkthrough/SKILL.md`](./bisheng/oral-walkthrough/SKILL.md)

---

## 说明
本仓库仅保存纯文本规范、可复用代码脚本与轻量视觉参考图（全库 < 2 MB），不包含大体积原始视频、成品 `.mp4`、字体版权文件或任何敏感凭据。
