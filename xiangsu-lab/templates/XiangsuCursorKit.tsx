import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface CursorKeyframe {
  frame: number;
  x: number;
  y: number;
  mode?: 'arrow' | 'hand' | 'grab';
  click?: boolean;
}

const EASE_SILK = Easing.bezier(0.22, 1, 0.36, 1);

function sampleCursorPos(keyframes: CursorKeyframe[], frame: number): {
  x: number;
  y: number;
  mode: 'arrow' | 'hand' | 'grab';
} {
  if (keyframes.length === 0) return { x: 960, y: 540, mode: 'arrow' };
  if (frame <= keyframes[0].frame) {
    return { x: keyframes[0].x, y: keyframes[0].y, mode: keyframes[0].mode ?? 'arrow' };
  }
  const last = keyframes[keyframes.length - 1];
  if (frame >= last.frame) {
    return { x: last.x, y: last.y, mode: last.mode ?? 'arrow' };
  }
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const t = (frame - a.frame) / span;
      const e = EASE_SILK(t);
      // Add subtle organic arc perpendicular to motion so cursor glides in curves, not robotic lines
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const arcAmt = Math.min(48, dist * 0.11) * Math.sin(t * Math.PI);
      const nx = dist > 1 ? -dy / dist : 0;
      const ny = dist > 1 ? dx / dist : 0;
      return {
        x: a.x + dx * e + nx * arcAmt,
        y: a.y + dy * e + ny * arcAmt,
        mode: t > 0.72 ? (b.mode ?? a.mode ?? 'arrow') : (a.mode ?? 'arrow'),
      };
    }
  }
  return { x: last.x, y: last.y, mode: last.mode ?? 'arrow' };
}

export const SilkCursorLayer: React.FC<{
  keyframes: CursorKeyframe[];
  color?: string;
  trailColor?: string;
  scale?: number;
  showTrail?: boolean;
}> = ({ keyframes, color = '#14C99B', trailColor = '#2DE2B2', scale = 1, showTrail = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const curr = sampleCursorPos(keyframes, frame);
  const prev = sampleCursorPos(keyframes, Math.max(0, frame - 2));
  const vx = curr.x - prev.x;
  const vy = curr.y - prev.y;
  const speed = Math.hypot(vx, vy);
  // Velocity-driven organic tilt
  const tiltDeg = Math.max(-24, Math.min(24, vx * 0.52));

  // Build glowing neon comet trail from recent 14 frames
  const trailPoints: { x: number; y: number }[] = [];
  for (let k = 14; k >= 0; k--) {
    const p = sampleCursorPos(keyframes, Math.max(0, frame - k * 1.1));
    trailPoints.push({ x: p.x, y: p.y });
  }

  // Click press squash + expanding ripples + 4-point star sparkles
  const activeClicks = keyframes
    .filter((kf) => kf.click && frame >= kf.frame && frame <= kf.frame + 36)
    .map((kf) => ({ ...kf, age: frame - kf.frame }));

  let clickScale = 1;
  for (const ck of activeClicks) {
    if (ck.age < 14) {
      const dip = Math.sin((ck.age / 14) * Math.PI);
      clickScale = Math.min(clickScale, 1 - 0.22 * dip);
    }
  }

  const pointerPop = spring({
    frame: curr.mode === 'hand' ? 8 : 12,
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 80 }}>
      {/* Optional SVG Motion Trail (disabled by default for clean Apple Keynote look!) */}
      {showTrail && speed > 1.8 && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="cursorTrailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={trailColor} stopOpacity="0" />
              <stop offset="100%" stopColor={color} stopOpacity={Math.min(0.82, speed / 18)} />
            </linearGradient>
            <filter id="trailGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <polyline
            points={trailPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
            fill="none"
            stroke="url(#cursorTrailGrad)"
            strokeWidth={Math.min(13, 4 + speed * 0.28)}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#trailGlow)"
          />
        </svg>
      )}

      {/* Subtle Restrained Keynote Click Ripple (no noisy cartoon sparkles!) */}
      {activeClicks.map((ck) => {
        const p = Math.min(1, ck.age / 22);
        const r = interpolate(p, [0, 1], [6, 44], { easing: EASE_SILK });
        const op = interpolate(p, [0, 0.18, 1], [0, 0.65, 0]);
        return (
          <div
            key={ck.frame}
            style={{
              position: 'absolute',
              left: ck.x - r,
              top: ck.y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              border: `2.5px solid ${color}`,
              background: `${trailColor}18`,
              opacity: op,
            }}
          />
        );
      })}

      {/* Stylized Rounded Vector Cursor (Arrow / Cartoon Hand / Grab) */}
      <div
        style={{
          position: 'absolute',
          left: curr.x,
          top: curr.y,
          transform: `translate(-6px, -4px) rotate(${tiltDeg}deg) scale(${scale * clickScale * (0.94 + 0.06 * pointerPop)})`,
          transformOrigin: '6px 4px',
          filter: 'drop-shadow(0 10px 18px rgba(10, 32, 28, 0.32))',
        }}
      >
        {curr.mode === 'arrow' && (
          <svg width="54" height="58" viewBox="0 0 54 58">
            <path
              d="M7 5 C7 3 9.5 2 11.4 3.4 L47 28.5 C49.2 30 48.2 33.4 45.5 33.7 L29.2 35.4 L21.4 50.8 C20.1 53.3 16.4 52.6 16.1 49.8 L7 5 Z"
              fill={color}
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {curr.mode === 'hand' && (
          <svg width="56" height="58" viewBox="0 0 56 58">
            <path
              d="M21 5 C24.5 5 26.5 7.2 26.5 10.5 L26.5 23 L29.5 20.5 C32 19.5 34.5 21 35 23.5 L37.5 22 C40 21.5 42.5 23.2 42.8 25.8 L44.8 25.2 C47.5 25.2 49.5 27.5 49.5 30.5 L49.5 37.5 C49.5 46.8 42.5 53 33 53 L26.5 53 C19.5 53 15 48.5 11.5 42 L6.5 33 C5 30.2 6.2 26.8 9 25.8 C11.8 24.8 14.5 26 16 28.5 L17.5 31 L17.5 10.5 C17.5 7.2 18.8 5 21 5 Z"
              fill={color}
              stroke="#FFFFFF"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {curr.mode === 'grab' && (
          <svg width="54" height="54" viewBox="0 0 54 54">
            <rect
              x="10"
              y="16"
              width="34"
              height="30"
              rx="14"
              fill="#0550E6"
              stroke="#FFFFFF"
              strokeWidth="4.2"
            />
            <path
              d="M17 16 V11 M24 15 V9 M31 15 V10 M38 17 V12"
              stroke="#FFFFFF"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>
    </div>
  );
};
