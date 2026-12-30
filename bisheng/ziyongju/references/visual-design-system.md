# BISHENG 自用局 · 视觉与动效设计系统（Visual Design System）

本规范完全对齐 `DSH改造成企业版_完整成片_V18_4K终版.mp4`（`DshV15Opening.tsx` + `DshFullVideo.tsx`），设计画布为 **`1920×1080 @ 30fps`**（渲染时 `--scale=2` 输出 `3840×2160` 4K）。

---

## 一、品牌色板与字体 Token

| 用途 | Token / 色值 | 说明 |
| :--- | :--- | :--- |
| 浅色 Keynote 底色 | `#F4F7FC` | 瑞士网格主背景 |
| 品牌主蓝（科技蓝） | `#0550E6` / `#165CE6` | `sgBlue` 大字用 `#165CE6`，UI 控件与标题用 `#0550E6` |
| 品牌青绿（强调青） | `#10A89B` / `#23C2C2` / `#39E5B8` | `sgTeal` 大字用 `#10A89B`，深色徽章高亮字用 `#39E5B8` |
| 深蓝墨色（主字/徽章底） | `#0F1D3A` / `#0B1628` | 正文标题 `#0F1D3A`，深色磨砂卡与胶囊底 `rgba(11, 22, 40, 0.88–0.92)` |
| 辅助灰字 | `#475569` / `#64748B` | 卡片说明文字与未激活进度条 |
| 玻璃卡片描边 | `#CBD8EE`（默认）/ `#10A89B` / `#0550E6`（聚焦） | `GLASS_CARD` 边框 |

### 字体规范（内置于 `resources/`）
- **A 幕巨型花字（中文）**：`ZCOOLKuHei`（`zcool-kuhei.ttf`，站酷酷黑）
- **A 幕巨型数字/英文 & B 幕标题/正文/字幕**：`DouyinSansBold, Douyin Sans, sans-serif`（`douyin.css`）
- **技术标签 / 百分比 / URL**：`Consolas, monospace`

---

## 二、核心动效函数与曲线铁律

```ts
const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

// 通用入场 / 退场 / 窗口（所有 interpolate 必须加 clamp）
function animIn(frame: number, start: number, dur = 10) {
  return interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_OUT,
  });
}
function animOut(frame: number, end: number, dur = 7) {
  return interpolate(frame, [end - dur, end], [1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_OUT,
  });
}
function win(frame: number, start: number, end: number, inDur = 10, outDur = 7) {
  if (frame < start || frame > end) return 0;
  return Math.min(animIn(frame, start, inDur), animOut(frame, end, outDur));
}

// 场景微运镜（赋予 Keynote 页面呼吸感）
function sceneCam(frame: number, start: number, end: number, xStart = 18, xEnd = -14) {
  const dur = Math.max(30, end - start);
  const local = frame - start;
  const scale = interpolate(local, [0, 18, dur], [1.04, 1.0, 1.035], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_OUT,
  });
  const x = interpolate(local, [0, dur], [xStart, xEnd], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_OUT,
  });
  return { scale, x };
}
```

- **Spring 弹性标准**：
  - 胸前里程碑大字 / CTA 卡片：`{ damping: 13–14, stiffness: 160–170 }`
  - B 幕内容卡片：`{ damping: 14, stiffness: 155–170 }`
- **零重叠原则**：相邻花字/卡片组切换时，前一组 `end = 下一组 start - 2`（留 2 帧洁净切换间隔）。

---

## 三、A 幕 · 全屏口播四层景深规范

A 幕用于开场、章间过渡 Hook、结尾品牌与官网 CTA，严格按 **4 个 zIndex 层级** 叠加：

1. **`zIndex: 1`（全屏口播底片）**
   - `OffthreadVideo` 满屏 `1920×1080`，`objectFit: 'cover'`，`transformOrigin: '50% 34%'`。
   - 随时间缓慢推近：`speakerZoom` 从 `1.05–1.06` 线性推至 `1.11–1.13`（中段过渡 Hook 固定 `1.09`）。

2. **`zIndex: 10`（脑后左右侧翼花字与卡片 — 物理位于人像背后）**
   - **粗白描边立体字样式**：
     ```ts
     const sgBlue: React.CSSProperties = {
       color: '#165CE6',
       WebkitTextStroke: '18px #FFFFFF',
       paintOrder: 'stroke fill',
       filter: 'drop-shadow(10px 14px 12px rgba(11, 22, 40, 0.32))',
     };
     const sgTeal: React.CSSProperties = {
       color: '#10A89B',
       WebkitTextStroke: '18px #FFFFFF',
       paintOrder: 'stroke fill',
       filter: 'drop-shadow(10px 14px 12px rgba(11, 22, 40, 0.32))',
     };
     ```
   - **左右贴墙安全坐标**（避开中央人像头部，自然被肩臂遮挡边缘）：
     - 左侧贴墙：`right: 1175`（`textAlign: 'right'`），`top: 162–195`
     - 右侧贴墙：`left: 1175`（`textAlign: 'left'`），`top: 162–195`
     - 开场首组大字加 3D 透视：`perspective(680px) rotateY(±18deg~20deg)` + `clipPath: inset(${(1 - p) * 100}% 0 0 0)` 向上擦出。
   - **中英文混排大字（如「开源 / Agent」）**：优先保持中文字 `ZCOOLKuHei 255–275px`，英文词用 `DouyinSansBold` + `fontWeight: 900`（可做 `scaleY(1.16–1.28)` 纵向提拔，或做成深蓝青边/渐变白边胶囊牌，避免英文字形过扁）。
   - **左右对称磨砂要点卡**（如开场收束过渡）：左卡浅色白底青边（`left: 56, top: 255, width: 560`），右卡深蓝底蓝边（`right: 56, top: 255, width: 560`），从左右两侧 `±48px` 弹入。
   - **结尾交互式官网浏览器卡**（如 `https://bisheng.ai`）：
     - 左墙：`right: 1175, top: 170`，双行大字（「免费 / 体验」）。
     - 右墙：`left: 1215, top: 235, width: 650`，深色磨砂浏览器窗口，依次演绎：**逐字打字机输入 URL → 光标闪烁 → `Enter ↵` 按钮变青绿 `✓ 访问` → 顶部 `4px` 青蓝进度条 0→100% 加载 → 展开下方开源官网与预约 CTA**。

3. **`zIndex: 20`（RVM 透明前景人像层）**
   - `<OffthreadVideo src={staticFile('...webm')} transparent muted />`，必须使用与 `zIndex: 1` **完全相同**的 `speakerZoom` 与 `transformOrigin: '50% 34%'`，分段落用 `<Sequence from={...} durationInFrames={...} layout="none">` 精准对齐。

4. **`zIndex: 25`（胸前居中前景大字 — 位于人像正前方）**
   - 仅用于**数据里程碑（如 `120万+`）**或**主品牌宣言（如 `BISHENG 3.0`）**。
   - 位置：`left: 0, right: 0, bottom: 138–145`，居中纵向排布：
     - 上方：深蓝胶囊标签（`rgba(11,22,40,0.88)` + `2px solid #39E5B8` + `Consolas 22px #39E5B8`）。
     - 下方：`DouyinSansBold 185–260px`，使用 `sgBlue` / `sgTeal` 白描边大字。

---

## 四、B 幕 · 浅色瑞士网格 Keynote 规范

### 1. 画布背景
- 底色 `#F4F7FC` + 两个 `filter: blur(30px)` 柔光径向渐变圆球（蓝 `620px` + 青 `560px`，随 `sin/cos(frame * 0.03~0.04)` 缓慢游走）+ `56×56px` 建筑网格（随 `(frame * 0.6) % 56` 平移）。
- 主内容区安全内边距：`padding: '84px 60px 124px'`（上方避让 `68px` 顶栏，下方避让 `58px` 字幕）。

### 2. 统一页头 `SectionHeader`
- 左：`10×66px` 竖向渐变条（`#10A89B → #23C2C2 → #0550E6`）+ `Consolas 18px` 大写英文标签 + `DouyinSansBold 54px #0F1D3A` 中文主标。
- 右：深蓝圆角胶囊（`#0F1D3A` 底 + `1.5px solid rgba(57,229,184,0.48)` + `#39E5B8 22px` 一句话结论）。

### 3. 常用页面版式库
- **2×2 四卡网格**（用于 4 项改造/核心能力）：去冗余大编号，用 Icon + 英文标签 + 右上角状态徽章（`待改造` → `✓ 内网已改造`）；当前讲到哪张卡片就 `3px` 彩色边框高亮聚焦，讲完后全部青绿边框脉冲；**右下角第 4 张卡文字区预留 `paddingRight: 175px`**，底部状态栏预留 `marginRight: 210px`，彻底避开圆形 PiP。
- **左右双栏动效对比 / 架构图**（用于痛点对比、权限拓扑、双架构、公平调度、安全围栏）。
- **三拍递进场景**（用于复杂流程演示，如插件准入 → 审批队列 → HITL 人工确认点击）。
- **三列终极总结清单**（Act 5）：超大 `90px` 编号 `01 / 02 / 03` + 青绿圆形 `✓` 徽章 + 一句话速查要点；**总结页自动隐藏圆形 PiP**，保持收尾大气完整。

### 4. 右下角悬浮圆形画中画（PiP）
- 尺寸与位置：`width: 198, height: 198, right: 32, bottom: 92, zIndex: 35, borderRadius: '50%'`。
- 边框与阴影：`border: '5px solid #FFFFFF'`，`boxShadow: '0 0 0 3px #10A89B, 0 18px 40px rgba(15, 29, 58, 0.22)'`。
- 人像居中构图：`objectFit: 'cover', objectPosition: '50% 24%'`，根据机位焦段微调 `scale(1.42) translateY(12%)`（中近景）或 `scale(1.68)`（中景）。
- **退场规则**：在原片机位异常/定格前或进入总结页前，用 `14 帧` 平滑缩放淡出（`pipVis: 1 → 0`，`scale(0.75 + 0.25 * pipVis)`）。

---

## 五、全局锁定顶栏与字幕规范

### 1. 顶部 `68px` 品牌与实时章节进度条（`zIndex: 40`）
- 背景：`rgba(255, 255, 255, 0.92)` + `backdropFilter: 'blur(12px)'` + `borderBottom: '1px solid rgba(15, 29, 58, 0.10)'`。
- 左侧：`bisheng-logo.png`（`height: 32`）+ 竖线 + 专题短标（`20px #0F1D3A`）。
- 右侧：3 个 `196px` 章节条（如 `01 身份边界` / `02 成本资源` / `03 准入审计`），开场段全部 `0%`，正文段按 `interpolate(frame, [ch.s, ch.e], [0, 100])` 实时推进并显示整数百分比，填充条为 `linear-gradient(90deg, #0550E6 0%, #23C2C2 60%, #39E5B8 100%)`。

### 2. 底部 `58px` 逐字锁定字幕（`zIndex: 40`）
- 底部压暗遮罩：`height: 132, zIndex: 25`，`linear-gradient(180deg, rgba(11,22,40,0) 0%, rgba(11,22,40,0.52) 100%)`。
- 字幕文字：`bottom: 24, left: 60, right: 60, textAlign: 'center'`，`DouyinSansBold 58px #FFFFFF`，`letterSpacing: 1`，`textShadow: '5px 6px 8px rgba(11, 22, 40, 0.94)'`。
- 断句规则：单行控制在 **10–18 字**，不加冗余标点（仅用空格断开语义），相邻字幕间隙 `≤ 5 帧` 自动首尾无缝衔接。
