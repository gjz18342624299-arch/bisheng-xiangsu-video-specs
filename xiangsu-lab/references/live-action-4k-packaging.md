# 项素实验室（DataElem Lab）真人出镜口播 4K 包装规范

> **沉淀来源**：2026-12-29 定稿的 4 条「项素实验室」真人实拍 + 工具演示 4K 成片与 Remotion 工程实践（[Video2AnnualReflectionV2.tsx](file:///d:/官号口播视频/remotion-edit/src/xiangsu/Video2AnnualReflectionV2.tsx)、[Video1LuckyDrawV3.tsx](file:///d:/官号口播视频/remotion-edit/src/xiangsu/Video1LuckyDrawV3.tsx)、[Video1BiliXhsV3.tsx](file:///d:/官号口播视频/remotion-edit/src/xiangsu/Video1BiliXhsV3.tsx)、[XiangsuKineticKit.tsx](file:///d:/官号口播视频/remotion-edit/src/xiangsu/XiangsuKineticKit.tsx)、[XiangsuCursorKit.tsx](file:///d:/官号口播视频/remotion-edit/src/xiangsu/XiangsuCursorKit.tsx)）。
> **定位**：与原录屏口播 SOP 区分，本规范专用于**真人白墙实拍出镜 + 浅色 Apple Keynote 风 B 幕 + 一鱼多吃多平台分发**的 4K 深度包装管线。

---

## 一、定稿基准样本与成片硬指标

| 成片文件 | 平台定位 | 分辨率 / 帧率 | 色彩空间 | 时长 | 体积 / 码率 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [项素实验室_2026年终自我剖析_V11真4K终版.mp4](file:///d:/官号口播视频/output_4k/项素实验室_2026年终自我剖析_V11真4K终版.mp4) | 通用全平台 | 3840×2160 @ 30fps | BT.709 / TV Range | 121.55s | 157.15 MB (10.8 Mbps) |
| [项素实验室_视频1_2027新岁求签_抖音小站_V10_4K终版.mp4](file:///d:/官号口播视频/output_4k/项素实验室_视频1_2027新岁求签_抖音小站_V10_4K终版.mp4) | 抖音小站（母版） | 3840×2160 @ 30fps | BT.709 / TV Range | 226.70s | 155.80 MB (5.77 Mbps) |
| [项素实验室_视频1_2027新岁求签_B站Toy_V3_4K终版.mp4](file:///d:/官号口播视频/output_4k/项素实验室_视频1_2027新岁求签_B站Toy_V3_4K终版.mp4) | B站 Toy（一鱼三吃） | 3840×2160 @ 30fps | BT.709 / TV Range | 229.40s | 177.84 MB (6.50 Mbps) |
| [项素实验室_视频1_2027新岁求签_小红书小工具_V3_4K终版.mp4](file:///d:/官号口播视频/output_4k/项素实验室_视频1_2027新岁求签_小红书小工具_V3_4K终版.mp4) | 小红书小工具（一鱼三吃） | 3840×2160 @ 30fps | BT.709 / TV Range | 227.30s | 146.02 MB (5.39 Mbps) |

**统一成片封装标准**：
- 编码：`libx264`，`-crf 17`，`-preset veryfast`（或 `fast`），`-pix_fmt yuv420p`，`-r 30`
- 色彩标记：`-color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +write_colr+faststart`
- 音频：`AAC 192kbps / 48kHz / 立体声`，最终整体响度 `loudnorm=I=-16:TP=-1.5:LRA=11`

---

## 二、品牌视觉系统（Clean Studio 浅色白绿体系）

> **核心美学**：**Zero Black（零黑场、零暗黑底）**，以明亮白墙与浅灰工作室画布为底，薄荷翡翠绿为主色、科技蓝为辅助强调色，呈现 Apple Keynote / 液态玻璃质感。

### 1. 色彩规范
| 用途 | 色值 | 说明 |
| :--- | :--- | :--- |
| 品牌薄荷绿（主色） | `#14C99B` | 胶囊竖条、状态圆点、3D 字挤出主色 |
| 高亮薄荷绿 | `#2DE2B2` | 进度条末端、胶囊竖条顶部渐变 |
| 深薄荷绿 | `#0B8E6C` | 激活态章节标题、小节眉标 |
| 科技蓝（辅助强调） | `#0550E6` | 进度条起始色、百分比数字、抓取态光标 |
| 主文字深墨色 | `#0F172A` | 字幕、卡片正文、品牌标题 |
| 次级灰文字 | `#475569` / `#64748B` | 副标、未激活章节 |
| 暖橙 / 朱红（局部高光） | `#D8481A` / `#A62C22` | 警示、抽签红运主题 |
| 浅灰工作台画布 | `linear-gradient(180deg, #FAFBFC 0%, #EFF3F8 100%)` | B 幕统一背景底 |
| 平台专属强调色（一鱼三吃） | B站 `#FB7299` / `#00AEEC`；小红书 `#FF2442` | 仅用于各平台 Hook/尾声专属模块 |

### 2. 字体体系
所有工程采用本地静态加载（`font-display: block`，杜绝首帧字体回退闪烁）：
- **大字花字 / 字幕 / 品牌胶囊**：`DouyinSansBold`（`fonts/DouyinSansBold.ttf`，字重 `700`）
- **正文 / 卡片 UI / 章节标签**：`NotoSansSC-VF`（`fonts/NotoSansSC-VF.ttf`，可变字重 `100–900`）
- **数据 / 百分比 / 代码**：`Consolas, monospace`（字重 `800`）

### 3. 卡片与表面材质（防闪烁铁律）
- **B 幕卡片**：`background: rgba(255, 255, 255, 0.98)`，`border: 2px solid rgba(15, 23, 42, 0.08)`，`borderRadius: 24px`，`boxShadow: 0 16px 45px rgba(15, 23, 42, 0.11)`（均为 1080p 逻辑像素，`--scale=2` 渲染时自动翻倍至 4K）。
- **铁律**：**严禁在动态视频层之上使用 `backdropFilter: blur(...)`**（Remotion 多进程并发渲染时会产生帧间闪烁）；视频之上的前景卡片、胸口徽章、字幕胶囊均应使用高不透明度实心白底（`rgba(255, 255, 255, 0.95–0.98)`）+ 柔和投影替代。

---

## 三、全片结构与 A/B 双幕四层景深规范

### 1. 全片四段式拼接结构
```text
[Hook 25–30s] → [4s 品牌片头（无叮响 4K 版）] → [Body 深度实操/演示] → [2.5s 品牌片尾 4K 版]
```
> 实战细节：项素实验室 4s 片头使用去叮响版本（`v7_intro_noding_4k.mp4`），避免与 Hook 结尾的转场音效打架。

### 2. A 幕：真人实拍四层景深（Hook 与结尾口播）
| 层级 (`z-index`) | 内容 | 关键规范 |
| :--- | :--- | :--- |
| **L1 底片层** | 原生 4K BT.709 真人实拍 | 缓慢呼吸缩放 `scale(1.0 → 1.028)`，`transformOrigin: 50% 42%` |
| **L2 脑后包装层 (`z=20`)** | 巨型 3D 立体字 / 双手机 / 双截图 / 热敏小票 | 严格收拢在人物双肩后方，与人物形成真实前后遮挡 |
| **L3 前景人像层 (`z=28`)** | 透明通道人像抠像（VP9 `yuva420p`） | 同步 L1 的 `scale` 与 `transformOrigin`，零错位遮住 L2 |
| **L4 前景信息层 (`z=85~96`)** | 胸口实心徽章 + 顶部品牌/进度栏 + 底部字幕 | 清晰压在最上层，绝不被人物或动效遮挡 |

### 3. B 幕：全宽 Keynote 演示页 + 左下角圆形 PiP
- **主舞台**：全宽平衡布局（`left: 68, right: 68, top: 110, bottom: 118`，逻辑 1080p），不再为了给口播留侧栏而把内容挤成半屏。
- **左下角悬浮圆形人像（Circular PiP）**：
  - 位置与尺寸：`left: 34px`，`bottom: 112px`，`width: 210px`，`height: 210px`（4K 下为 `420×420px`），`borderRadius: 50%`，`zIndex: 82–85`
  - 边框与阴影：`border: 5px solid #FFFFFF`，`boxShadow: 0 16px 42px rgba(15,23,42,0.28), 0 0 0 3.5px rgba(20,201,155,0.50)`
  - 内部裁切：`scale(1.65~1.88)` 居中偏上聚焦人脸，配合正弦微浮 `translateY(sin(frame / 16) * 4.5px)`

---

## 四、常驻 UI 框架（顶栏、章节条、字幕）

> 以下尺寸均以 **逻辑 `1920×1080`** 为准，渲染 `--scale=2` 后自动精确放大 2 倍至 `3840×2160`。

### 1. 左上角品牌胶囊 (`z=90`)
- 位置：`top: 28px, left: 40–42px`；`padding: 9px 18px`；`borderRadius: 999px`
- 样式：白底 `rgba(255,255,255,0.92–0.95)` + 细边 `1.5px solid rgba(15,23,42,0.08)` + `10px` 薄荷绿圆点 + `17px` 粗体 `DataelemLab · 项素实验室`

### 2. 右上角 4 段独立章节进度条 (`z=90`)
- 位置：`top: 24px, right: 40–42px`；`padding: 10px 18px`；`borderRadius: 16px`
- 结构：4 个独立子项（每项宽 `132px`，间距 `16px`），每项含「章节名（`14px`）+ 实时百分比（`12px Consolas`）+ `6px` 高进度条」
- 进度条填充：`linear-gradient(90deg, #0550E6 0%, #14C99B 65%, #2DE2B2 100%)`
- 状态色：进行中标题 `#0B8E6C` + 百分比 `#0550E6`；已完成 `#0F172A`；未开始 `#64748B`

### 3. 底部统一白绿胶囊字幕 (`z=96`)
- 位置：`bottom: 24px`，水平居中（`left: 60, right: 60`），**单行不换行（`whiteSpace: nowrap`）**
- 胶囊容器：`padding: 12px 32px`，`borderRadius: 999px`，白底 `rgba(255,255,255,0.96)`，`border: 2px solid #FFFFFF`，柔影 `0 14px 36px rgba(14,72,58,0.18)`
- 左侧色条：`width: 8px, height: 34px, borderRadius: 999px`，薄荷绿竖向渐变（`#2DE2B2 → #14C99B`）
- 字体：`DouyinSansBold`，`fontSize: 44px`（4K 下 `88px`），`letterSpacing: 1px`，`color: #0F172A`
- 入场动效：前 `120ms` 向上位移 `10px → 0px`（`EASE_OUT`），前 `90ms` 透明度 `0 → 1`

---

## 五、核心动效基元与真实 UI 演示规范

1. **缓动曲线标准**：
   - 快出缓停：`EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1)`
   - 运镜/滑动：`EASE_SMOOTH = Easing.bezier(0.22, 1, 0.36, 1)`
   - 弹性入场：`spring({ damping: 15–18, stiffness: 130–155 })`
2. **脑后巨型 3D 白绿立体字（Option F）**：
   - 字号：单字 `490px`（如 `奇 | 点`），双字 `320–365px`（如 `抖音 | 小站`、`年终 | 总结`）
   - 样式：白字 `#FFFFFF` + 深绿描边 `WebkitTextStroke: 9–12px #0F2E28`（`paintOrder: stroke fill`）+ 6–7 层薄荷绿阶梯硬投影（`#2DE2B2 → #06654C`）+ 底部柔影
   - 透视与漂浮：左右镜像 `perspective(720–900px) rotateY(±16~18deg) rotateX(5deg) rotateZ(∓3deg)`，配合反相上下浮动 `±8px`；文字必须向内收拢至双肩后方，避免贴近画面边缘。
3. **丝滑录屏光标套件（[XiangsuCursorKit.tsx](file:///d:/官号口播视频/remotion-edit/src/xiangsu/XiangsuCursorKit.tsx)）**：
   - 支持 `arrow / hand / grab` 三种圆润矢量光标，路径采用垂直法向弧线偏移（非机械直线）+ 速度驱动倾斜（`±24°`）
   - 点击反馈：按压缩放 `1 → 0.78` + 22 帧克制单环涟漪（`6px → 44px`）
   - **默认关闭霓虹拖尾（`showTrail = false`）与夸张星星粒子**，保持干净克制的 Apple Keynote 质感。
4. **扁平高可读 3D 运镜追踪**：
   - 演示真实软件录屏或网页长图时，3D 倾斜角严格控制在 `rotateX: 1.5°~3.5°`、`rotateY: ±3°~5°` 以内，通过平滑推近与逐行追踪引导视线，绝不做夸张大透视导致文字变形。
   - **真实 UI 优先**：软件操作、官网介绍、平台入口、品牌 Logo（DeepSeek / Qwen / Doubao / OpenAI / Claude）一律使用 **60fps 真实录屏或官方高清真实截图**，禁止用粗糙自绘线框图敷衍。

---

## 六、口播零停顿精剪与三轨混音规范

### 1. 声学谷底零停顿精剪（[build_v2_tight_speech.py](file:///d:/官号口播视频/temp/build_v2_tight_speech.py)）
- 基于 `16kHz` WAV 按 `10ms` 窗口计算 RMS 能量包络（阈值 `thresh = 0.013`）
- 裁除所有口误、重录、叹气与句内 `>= 220ms` 死静音，过滤 `< 40ms` 杂音毛刺
- 辅音防吞字余量：片段前留 `35ms`（句中 `25ms`），尾留 `45ms`（句中 `25ms`），首尾各施加 `10ms` 线性淡入淡出防爆音

### 2. 6 类帧级音效 + 三轨侧链混音
- **6 类标准音效**：`sfx_impact.wav`（开场重击）、`sfx_whoosh.wav`（转场/切换）、`sfx_pop.wav`（气泡/标签弹出）、`sfx_card.wav`（卡片/截图入场）、`sfx_ding.wav`（完成/高亮提示）、`sfx_sparkle.wav`（成果揭晓/彩蛋），通过 `build_sfx_track.mjs` 按帧号生成无损音轨，整体增益 `+1.5dB`。
- **三轨混音链路（FFmpeg）**：
  - **人声轨**：`48kHz stereo` → `highpass=f=80`（去低频喷麦）→ 分出一支作为侧链触发源 `[v_sc]`
  - **BGM 轨**：循环截取 → `volume=-13.8dB` + 首尾淡入淡出（`0.25–0.7s`）→ `sidechaincompress=threshold=0.06:ratio=1.6:attack=30:release=250:makeup=1`
  - **总输出**：`amix=inputs=3:duration=first:normalize=0` → `alimiter=limit=0.95` → 最终成片阶段统一 `loudnorm=I=-16:TP=-1.5:LRA=11`

---

## 七、“一鱼三吃”多平台复用与小红书防限流规范

> 以《2027 新岁求签》为例，抖音小站 / B站 Toy / 小红书小工具三平台共享核心实操中段，**渲染耗时减少 60%+**。

1. **三段式复用架构（[render_bili_xhs_4k.ps1](file:///d:/官号口播视频/temp/render_bili_xhs_4k.ps1)）**：
   - **完全复用中段**：直接切取母版 `v7_body_4k.mp4[0..3511f]`（共 117s 的通用 DSH 实操画面）
   - **仅叠加右上角章节条补丁**：单独渲染 `1340×192px`（4K）的 `Video1BiliTopBarV3` / `Video1XhsTopBarV3`，通过 `overlay=x=2500:y=0` 像素级替换母版右上角章节名称（如 `01 小站红利` → `01 Toy红利` / `01 工具红利`）
   - **按平台定制首尾**：仅渲染各自专属的 `Hook`（29–30s）与 `Tail`（平台专属部署步骤 + 尾声三连）
2. **小红书平台防限流字幕补丁（[patch_v3_real_ui_and_xhs_subs.ps1](file:///d:/官号口播视频/temp/patch_v3_real_ui_and_xhs_subs.ps1)）**：
   - 遇到母版共用中段字幕里出现竞品/站外敏感工具全称时，**不重渲整段 4K**，而是单独渲染 `3840×240px` 的极小底部字幕补丁条（`XhsSubBarPatch`），通过 `overlay=x=0:y=1920` 精准覆盖目标帧区间：
     - `Cursor / Claude Code` → `CS、CC`
     - `DeepSeek / 千问 / 豆包` → `DS、QW、DB`

---

## 八、真 4K 渲染、白墙抠像与局部增量热更管线

### 1. 白墙真人实拍前景抠像（[remake_v4_mattes.py](file:///d:/官号口播视频/temp/remake_v4_mattes.py)）
- 分辨率：`1280×720 @ 30fps`（用于脑后大字遮挡足够锐利且解码极快）
- 算法：HSV 识别白墙与左下角墙影（`v > 115 & s < 42`）→ 四周边界 7 种子点 `floodFill`（保护人物内部亮区不被抠穿）→ 左右 22% 边缘强清 → 形态学闭/开运算（`7×7` / `5×5` 椭圆核）→ 仅保留最大连通域（人物主体）→ `5×5` 高斯羽化并清除 `< 18` 残雾
- 编码：`libvpx-vp9`，`-pix_fmt yuva420p`，`-crf 22`，BT.709 色彩标记，`-auto-alt-ref 0`

### 2. 真 4K 序列帧渲染与防偏色矩阵（核心）
```powershell
# 1) 逻辑 1080p 以 --scale=2 导出真 4K JPEG 序列
npx remotion render $bundleDir <CompId> $seqDir --sequence --scale=2 --image-format=jpeg --jpeg-quality=94 --concurrency=6 --gl=angle

# 2) FFmpeg 强制 Full(BT.601) -> TV(BT.709) 矩阵转换（确保肤色 100% 还原原片）
-vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p"
```

### 3. 局部增量 4K 热更与 QA 验收（[render_v10_inc4k.ps1](file:///d:/官号口播视频/temp/render_v10_inc4k.ps1)）
- **秒级/分钟级局部修片**：改某个镜头时，仅用 `--frames=start-end` 渲染变动帧，通过 FFmpeg `trim=start_frame=...:end_frame=...,setpts=PTS-STARTPTS` + `concat` 无缝替换，音轨直接 `-c:a copy`（零重新压缩、零音画漂移）。
- **自动化视觉 QA**：每次出片自动抽 4 帧（2×2）或 6 帧（3×2）接触表 JPG（覆盖开场 3D 字、真实 UI 截图、字幕补丁、尾声卡片），人工/视觉核验无误后再归档交付。

---

## 九、导演审片避坑红线清单（实战总结）

1. **禁止在视频上叠 CSS `backdrop-filter`** → 必现并发渲染闪烁；改用 `rgba(255,255,255,0.95–0.98)` 实心白底卡片。
2. **禁止跳过 Full→TV BT.709 矩阵转换** → JPEG 序列默认 Full Range BT.601，直接编码会导致人物肤色发暗发灰。
3. **禁止小票/主体卡片歪斜构图** → 热敏小票、主视觉卡片必须端正居中，杜绝刻意歪斜。
4. **禁止用自绘假 UI 替代真实官方界面** → 凡提及平台入口、工具界面、AI 模型，一律上真实截图或 60fps 真实录屏。
5. **脑后 3D 大字必须向内收拢** → 紧贴人物双肩后方，才能借前景 Alpha 抠像打通立体纵深感。
6. **修片严禁全片重渲** → 一律走 `--frames=start-end` 局部增量渲染或 `overlay` 局部条带补丁（右上角章节条 / 底部字幕条）。
