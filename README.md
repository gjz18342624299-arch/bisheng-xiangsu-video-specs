# BISHENG & 项素实验室（DataElem Lab）全系列视频包装规范库

本仓库统一沉淀 **三大官方视频系列** 的剪辑 SOP、4K/2K 视觉包装规范、Remotion 组件模板、剪映原生参数、音视频混音管线及封面/文案标准，**让任何人拿到本库即可直接剪出完全一致的高水准成片**。

---

## 三大视频系列总览

| 系列 | 适用场景 | 画面风格与载体 | 核心规范入口 |
| :--- | :--- | :--- | :--- |
| **1. 项素实验室（DataElem Lab）** | 开源工具安利、AI 效率实操、一鱼三吃多平台分发（抖音小站 / B站 Toy / 小红书小工具） | **横屏 4K · Clean Studio 白绿体系（Zero Black）** + 薄荷绿 `#14C99B` + 脑后 3D 立体字 + 左下角 `210px` 圆形 PiP + 白底绿条胶囊字幕 + Remotion 增量 4K | [项素实验室 4K 包装规范](./xiangsu-lab/references/live-action-4k-packaging.md) · [总览 SKILL](./xiangsu-lab/SKILL.md) |
| **2. BISHENG 自用局 & 官号口播** | 企业级 AgentOps 深度拆解、BISHENG 品牌真人实拍 / 录屏实操 | **横屏 4K · 浅色瑞士网格 Keynote + 蓝青撞色**（`#0550E6` / `#10A89B`）+ RVM 脑后 3D 景深大字 + 右下角 `198px` 圆形 PiP + 顶部 `68px` 实时进度条 + 58px 逐字字幕 | [BISHENG 自用局 4K 规范](./bisheng/ziyongju/SKILL.md) · [官号录屏口播规范](./bisheng/oral-walkthrough/SKILL.md) |
| **3. BISHENG ToB 标杆案例（《AI 在一线》）** | 大型国央企 / 行业龙头一线落地访谈与深度案例宣传片 | **竖屏 2K/1080p 双产线**：<br>① **V2 真人采访主力线**：剪映原生可编辑草稿 + `字由倔强黑` 44 白描边脑后压字 + 三轨同步飞移大标题 + 粗粉笔白边封面；<br>② **V1 配音三段式线**：顶 488 / 中 824 / 底 608 + 12 类深海蓝讲解卡 | [ToB 案例总览](./tob-case-video/README.md) · [V2 真人采访规范](./tob-case-video/references/interview-case-workflow.md) · [V1 视觉规范](./tob-case-video/references/visual-packaging-spec.md) |
| **4. 全系列多比例封面规范** | `3:4` / `4:3` / `16:9` 全平台封面（小红书 / 视频号 / 抖音 / B站 / 公众号） | 项素 A1 白绿立体字 & 白底笔刷风 · BISHENG 深蓝底图 & 波普/撕纸风 · ToB 案例粗粉笔白边风 + 200px 缩略图验收法 | [全系列封面设计规范](./cover-design-spec.md) |

---

## 各系列可复用代码与视觉基准

### 1. 项素实验室（`xiangsu-lab/`）
- **视觉基准图**：[`xiangsu-4k-ref-annual.jpg`](./xiangsu-lab/examples/xiangsu-4k-ref-annual.jpg) · [`xiangsu-4k-ref-luckydraw.jpg`](./xiangsu-lab/examples/xiangsu-4k-ref-luckydraw.jpg)
- **Remotion 套件**：[`XiangsuKineticKit.tsx`](./xiangsu-lab/templates/XiangsuKineticKit.tsx) · [`XiangsuCursorKit.tsx`](./xiangsu-lab/templates/XiangsuCursorKit.tsx)
- **自动化脚本**：[`remake_v4_mattes.py`](./xiangsu-lab/scripts/remake_v4_mattes.py)（白墙抠像）、[`build_v2_tight_speech.py`](./xiangsu-lab/scripts/build_v2_tight_speech.py)（零停顿精剪）、[`render_inc4k_example.ps1`](./xiangsu-lab/scripts/render_inc4k_example.ps1)（增量 4K）、[`render_multiplatform_example.ps1`](./xiangsu-lab/scripts/render_multiplatform_example.ps1)（一鱼三吃）

### 2. BISHENG 自用局 & 官号口播（`bisheng/`）
- **视觉与工程规范**：[`visual-design-system.md`](./bisheng/ziyongju/references/visual-design-system.md) · [`audio-render-pipeline.md`](./bisheng/ziyongju/references/audio-render-pipeline.md) · [`copywriting-and-cover.md`](./bisheng/ziyongju/references/copywriting-and-cover.md)
- **自动化脚本**：[`matte_speaker_rvm.py`](./bisheng/ziyongju/scripts/matte_speaker_rvm.py)（RVM 前景抠像）、[`build_sfx_track.mjs`](./bisheng/ziyongju/scripts/build_sfx_track.mjs)（6 类音效轨）、[`render_4k_sequence.ps1`](./bisheng/ziyongju/scripts/render_4k_sequence.ps1)（4K 序列帧零漂移拼接）

### 3. BISHENG ToB 标杆案例（`tob-case-video/`）
- **V2 真人采访 1 天出片规范**：[`interview-case-workflow.md`](./tob-case-video/references/interview-case-workflow.md)（含剪映原生文字/描边/阴影/动画完整封板参数）
- **V1 竖屏三段式规范**：[`visual-packaging-spec.md`](./tob-case-video/references/visual-packaging-spec.md)（含三段像素坐标、品牌色 Token、12 类讲解卡与动画 5 铁律）
- **八段式案例文案规范**：[`copywriting-spec.md`](./tob-case-video/references/copywriting-spec.md)

---

## 合规与轻量说明
本仓库仅托管纯文本规范、可复用模板代码与轻量参考图（< 2 MB），所有客户案例均已严格匿名脱敏，不包含大体积视频原片、版权字体或任何敏感凭据。
