import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { SubItem } from '../data/v2_data';

// ============================================================================
// 项素实验室 (DataElem Lab) 4K Apple Liquid Glass Kinetic Design System
// Native 3840x2160 @ 30fps | Zero Black | Mint-Emerald + Frosted White Glass
// ============================================================================

export const COLORS = {
  mint: '#14C99B',
  mintBright: '#2DE2B2',
  mintDeep: '#0B8E6C',
  mintSoft: 'rgba(20, 201, 155, 0.14)',
  ink: '#172824',
  inkMuted: '#4A635C',
  glassBg: 'rgba(255, 255, 255, 0.78)',
  glassBgStrong: 'rgba(255, 255, 255, 0.88)',
  glassBorder: 'rgba(255, 255, 255, 0.92)',
  glassShadow: '0 28px 80px rgba(14, 72, 58, 0.14), inset 0 2px 0 rgba(255,255,255,0.95)',
  orange: '#D8481A',
  orangeSoft: 'rgba(216, 72, 26, 0.14)',
  vermilion: '#A62C22',
  gold: '#C49A45',
  canvasLight: '#F4FAF8',
};

export const EASE_EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_SMOOTH = Easing.bezier(0.22, 1, 0.36, 1);

export const XiangsuFontLoader: React.FC = () => (
  <>
    <link rel="stylesheet" href={staticFile('dsh-full/douyin.css')} />
    <style>{`* { box-sizing: border-box; }`}</style>
  </>
);

// Animated drifting soft mesh background for full-screen Act 2 Liquid Glass canvases
export const LiquidGlassBackdrop: React.FC<{
  accent?: string;
  secondary?: string;
}> = ({ accent = '#2DE2B2', secondary = '#7AE8D5' }) => {
  const frame = useCurrentFrame();
  const dx1 = Math.sin(frame / 45) * 140;
  const dy1 = Math.cos(frame / 55) * 90;
  const dx2 = Math.cos(frame / 50) * 160;
  const dy2 = Math.sin(frame / 40) * 110;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #F7FCFA 0%, #EDF8F4 52%, #F3FBF9 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural dot grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(20, 201, 155, 0.16) 2px, transparent 2px)',
          backgroundSize: '64px 64px',
          opacity: 0.55,
        }}
      />
      {/* Drifting soft glow orb 1 */}
      <div
        style={{
          position: 'absolute',
          width: 1400,
          height: 1400,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}38 0%, ${accent}00 70%)`,
          left: -200 + dx1,
          top: -320 + dy1,
          filter: 'blur(60px)',
        }}
      />
      {/* Drifting soft glow orb 2 */}
      <div
        style={{
          position: 'absolute',
          width: 1600,
          height: 1600,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondary}35 0%, ${secondary}00 70%)`,
          right: -280 + dx2,
          bottom: -360 + dy2,
          filter: 'blur(70px)',
        }}
      />
    </AbsoluteFill>
  );
};

// Reusable Apple Liquid Glass Card with live specular sheen sweep
export const LiquidGlassCard: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  enterFrame?: number;
  sheenDelay?: number;
  accentBorder?: string;
}> = ({ children, style, enterFrame = 0, sheenDelay = 12, accentBorder }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - enterFrame);
  const prog = spring({
    frame: local,
    fps,
    config: { damping: 18, stiffness: 130, mass: 0.8 },
  });
  const translateY = interpolate(prog, [0, 1], [68, 0]);
  const scale = interpolate(prog, [0, 1], [0.95, 1]);
  const opacity = interpolate(local, [0, 10], [0, 1], { extrapolateRight: 'clamp' });

  // Periodic glass specular sheen sweep across card
  const sheenCycle = (frame + sheenDelay * 3) % 135;
  const sheenX = interpolate(sheenCycle, [0, 42], [-120, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_SMOOTH,
  });

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: COLORS.glassBgStrong,
        backdropFilter: 'blur(42px) saturate(190%)',
        WebkitBackdropFilter: 'blur(42px) saturate(190%)',
        border: `2.5px solid ${accentBorder || COLORS.glassBorder}`,
        borderRadius: 48,
        boxShadow: COLORS.glassShadow,
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity,
        ...style,
      }}
    >
      {/* Dynamic Apple glass light sheen */}
      <div
        style={{
          position: 'absolute',
          top: '-30%',
          bottom: '-30%',
          left: `${sheenX}%`,
          width: '32%',
          background:
            'linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.52) 50%, rgba(255,255,255,0) 100%)',
          transform: 'skewX(-18deg)',
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  );
};

// Persistent Top Chrome: Top-left DataelemLab brand pill + Top-right Apple Liquid Glass Progress Bar
export const GlobalChrome4K: React.FC<{
  chapters: { label: string; startFrame: number }[];
  totalFrames: number;
  accentColor?: string;
}> = ({ chapters, totalFrames, accentColor = COLORS.mint }) => {
  const frame = useCurrentFrame();
  const overallPct = Math.min(100, Math.max(0, (frame / totalFrames) * 100));

  let activeIdx = 0;
  for (let i = 0; i < chapters.length; i++) {
    if (frame >= chapters[i].startFrame) activeIdx = i;
  }

  const pulse = 0.72 + 0.28 * Math.sin(frame / 10);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 90 }}>
      {/* Top-left subtle DataelemLab brand watermark pill */}
      <div
        style={{
          position: 'absolute',
          top: 68,
          left: 88,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          padding: '18px 34px',
          borderRadius: 999,
          background: 'rgba(255, 255, 255, 0.72)',
          backdropFilter: 'blur(32px) saturate(180%)',
          border: '2px solid rgba(255, 255, 255, 0.92)',
          boxShadow: '0 14px 40px rgba(14, 72, 58, 0.10)',
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: accentColor,
            boxShadow: `0 0 ${18 * pulse}px ${accentColor}`,
            opacity: pulse,
          }}
        />
        <span
          style={{
            fontFamily: '"DouyinSansBold", "Noto Sans SC", sans-serif',
            fontSize: 34,
            letterSpacing: 1.5,
            color: COLORS.ink,
          }}
        >
          DataelemLab · 项素实验室
        </span>
      </div>

      {/* Top-right Apple Liquid Glass Chapter Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 68,
          right: 88,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          padding: '16px 28px',
          borderRadius: 999,
          background: 'rgba(255, 255, 255, 0.76)',
          backdropFilter: 'blur(36px) saturate(190%)',
          border: '2px solid rgba(255, 255, 255, 0.94)',
          boxShadow: '0 14px 42px rgba(14, 72, 58, 0.10)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {chapters.map((ch, idx) => {
            const isActive = idx === activeIdx;
            const isDone = idx < activeIdx;
            return (
              <div
                key={ch.label}
                style={{
                  padding: isActive ? '10px 26px' : '10px 18px',
                  borderRadius: 999,
                  background: isActive
                    ? `linear-gradient(135deg, ${accentColor}, ${COLORS.mintBright})`
                    : isDone
                    ? 'rgba(20, 201, 155, 0.14)'
                    : 'transparent',
                  color: isActive ? '#FFFFFF' : isDone ? COLORS.mintDeep : COLORS.inkMuted,
                  fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
                  fontSize: 28,
                  fontWeight: isActive ? 700 : 500,
                  boxShadow: isActive ? `0 8px 24px ${accentColor}55` : 'none',
                }}
              >
                {ch.label}
              </div>
            );
          })}
        </div>
        {/* Smooth thin progress bar */}
        <div
          style={{
            width: 140,
            height: 12,
            borderRadius: 999,
            background: 'rgba(20, 201, 155, 0.16)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${overallPct}%`,
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, ${accentColor}, ${COLORS.mintBright})`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Bottom Light Frosted Apple Liquid Glass Single-Line Subtitle (Zero Black!)
export const LiquidGlassSubtitle4K: React.FC<{
  subtitles: SubItem[];
  accentColor?: string;
}> = ({ subtitles, accentColor = COLORS.mint }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame * 1000) / fps;
  const current = subtitles.find((s) => s.startMs <= ms && ms < s.endMs);
  if (!current) return null;

  const localMs = ms - current.startMs;
  const enterY = interpolate(localMs, [0, 140], [18, 0], {
    extrapolateRight: 'clamp',
    easing: EASE_EXPO_OUT,
  });
  const enterOp = interpolate(localMs, [0, 110], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 95 }}>
      <div
        style={{
          position: 'absolute',
          left: 160,
          right: 160,
          bottom: 84,
          display: 'flex',
          justifyContent: 'center',
          transform: `translateY(${enterY}px)`,
          opacity: enterOp,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 22,
            padding: '22px 54px',
            borderRadius: 999,
            background: 'rgba(255, 255, 255, 0.84)',
            backdropFilter: 'blur(38px) saturate(200%)',
            WebkitBackdropFilter: 'blur(38px) saturate(200%)',
            border: '2.5px solid rgba(255, 255, 255, 0.96)',
            boxShadow: '0 22px 60px rgba(14, 72, 58, 0.16), inset 0 2px 0 rgba(255,255,255,1)',
          }}
        >
          <span
            style={{
              width: 14,
              height: 44,
              borderRadius: 999,
              background: `linear-gradient(180deg, ${COLORS.mintBright}, ${accentColor})`,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
              fontSize: 64,
              fontWeight: 700,
              letterSpacing: 1.2,
              color: COLORS.ink,
              whiteSpace: 'nowrap',
            }}
          >
            {current.text}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Beat 1: Pure Giant Sculpted 3D Typography (NO cards simultaneously! Clean entrance & exit!)
export const KineticGiant3DType4K: React.FC<{
  leftWord: string;
  rightWord: string;
  subBadge?: string;
  startFrame: number;
  endFrame: number;
  accent?: string;
}> = ({ leftWord, rightWord, subBadge, startFrame, endFrame, accent = COLORS.mint }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > endFrame) return null;

  const local = frame - startFrame;
  const dur = endFrame - startFrame;
  const enterP = interpolate(local, [0, 16], [0, 1], {
    extrapolateRight: 'clamp',
    easing: EASE_EXPO_OUT,
  });
  const exitP = interpolate(local, [dur - 14, dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_SMOOTH,
  });
  const opacity = enterP * (1 - exitP);
  const floatY = Math.sin(local / 11) * 14;
  const leftX = interpolate(enterP, [0, 1], [-140, 0]) - exitP * 90;
  const rightX = interpolate(enterP, [0, 1], [140, 0]) + exitP * 90;
  const scale = interpolate(enterP, [0, 1], [0.84, 1]) * (1 - exitP * 0.06);

  const textStyle: React.CSSProperties = {
    fontFamily: '"DouyinSansBold", "Noto Sans SC", sans-serif',
    fontSize: 390,
    lineHeight: 1.0,
    letterSpacing: 4,
    color: accent,
    WebkitTextStroke: '10px rgba(255,255,255,0.96)',
    paintOrder: 'stroke fill',
    textShadow: `
      0 8px 0 #0D9D78,
      0 16px 0 #0A7B5D,
      0 24px 0 rgba(10, 123, 93, 0.55),
      0 44px 84px rgba(14, 92, 74, 0.34)
    `,
    filter: 'drop-shadow(0 18px 32px rgba(20, 201, 155, 0.28))',
  };

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 25, opacity }}>
      {/* Left giant sculpted 3D word (large, close to speaker head, pure type only!) */}
      <div
        style={{
          position: 'absolute',
          left: 240,
          top: 430 + floatY,
          transform: `translateX(${leftX}px) scale(${scale}) perspective(1200px) rotateY(10deg)`,
        }}
      >
        <div style={textStyle}>{leftWord}</div>
      </div>

      {/* Right giant sculpted 3D word */}
      <div
        style={{
          position: 'absolute',
          right: 240,
          top: 430 - floatY,
          transform: `translateX(${rightX}px) scale(${scale}) perspective(1200px) rotateY(-10deg)`,
          textAlign: 'right',
        }}
      >
        <div style={textStyle}>{rightWord}</div>
      </div>
    </AbsoluteFill>
  );
};

// Speaker Circular PIP for Act 2 Full-Screen Kinetic Motion Graphics
export const SpeakerPip4K: React.FC<{
  videoElement: React.ReactNode;
  enterFrame?: number;
}> = ({ videoElement, enterFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  const floatY = Math.sin(frame / 16) * 8;

  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        bottom: 240,
        width: 520,
        height: 520,
        borderRadius: '50%',
        overflow: 'hidden',
        border: '10px solid rgba(255, 255, 255, 0.95)',
        boxShadow: '0 32px 90px rgba(14, 72, 58, 0.22), 0 0 0 6px rgba(20, 201, 155, 0.35)',
        transform: `scale(${s}) translateY(${floatY}px)`,
        zIndex: 80,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: 'scale(1.65) translateY(8%)',
          transformOrigin: 'center center',
        }}
      >
        {videoElement}
      </div>
    </div>
  );
};
