import React, { useEffect, useRef, useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { playSound } from '../utils/sound';

interface DotPoint {
  bx: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  lightRadius: number;
  darkRadius: number;
  darkAlpha: number;
  accent: boolean;
}

export type HalftoneRenderStyle = 'dots' | 'pixel' | 'ascii';

export interface HalftonePortraitProps {
  size?: number;
  height?: number;
  interactive?: boolean;
  dotPitch?: number;
  repulsion?: number;
  accentMode?: 'mono' | 'signal' | 'cyber';
  renderStyle?: HalftoneRenderStyle;
  customImageSrc?: string | null;
  removeBackdrop?: boolean;
  showHint?: boolean;
  canvasExportRef?: React.RefObject<HTMLCanvasElement | null>;
}

/**
 * Interactive Halftone Dot-Matrix Portrait inspired by cali.so.
 * Defaults to the user's real portrait (`/avatar.jpg`), automatically detects and keys out
 * solid ID-photo backdrops (e.g. blue backdrop) by sampling image corners, applies studio
 * tonal S-curve contrast for crisp facial halftone fidelity, and adds subtle magnetic cursor physics.
 */
export const HalftonePortrait: React.FC<HalftonePortraitProps> = ({
  size = 210,
  height,
  interactive = true,
  dotPitch = 4.2,
  repulsion = 20,
  accentMode: propAccentMode,
  renderStyle = 'dots',
  customImageSrc = null,
  removeBackdrop = true,
  showHint = true,
  canvasExportRef,
}) => {
  const internalRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = canvasExportRef ?? internalRef;
  const { resolvedTheme } = usePreferences();
  const [localSignal, setLocalSignal] = useState(false);
  const accentMode = propAccentMode ?? (localSignal ? 'signal' : 'mono');

  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const canvasH = height ?? Math.round(size * 1.18);
  const defaultAvatarUrl = `${import.meta.env.BASE_URL}avatar.jpg`;
  const effectiveSrc = customImageSrc || defaultAvatarUrl;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = canvasH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let dots: DotPoint[] = [];
    let rafId = 0;
    let cancelled = false;

    const buildDotsFromSampleCanvas = (
      sampleCtx: CanvasRenderingContext2D,
      w: number,
      h: number,
      doKeyBackdrop: boolean
    ) => {
      const imgData = sampleCtx.getImageData(0, 0, w, h).data;

      // Sample 4 top-corner blocks to detect solid backdrop color (e.g. ID-photo blue)
      let bgR = 0, bgG = 0, bgB = 0, samples = 0;
      const samplePts = [
        [2, 2], [6, 2], [2, 6],
        [w - 3, 2], [w - 7, 2], [w - 3, 6],
        [2, Math.floor(h * 0.25)], [w - 3, Math.floor(h * 0.25)],
      ];
      for (const [sx, sy] of samplePts) {
        const i = (sy * w + sx) * 4;
        bgR += imgData[i];
        bgG += imgData[i + 1];
        bgB += imgData[i + 2];
        samples++;
      }
      bgR /= samples;
      bgG /= samples;
      bgB /= samples;

      // Check if backdrop is strongly chromatic (like blue/red/white studio backdrop)
      const bgChroma = Math.max(bgR, bgG, bgB) - Math.min(bgR, bgG, bgB);
      const isBlueBackdrop = bgB > 150 && bgB - bgR > 45;

      const nextDots: DotPoint[] = [];
      const step = Math.max(3.4, dotPitch);

      for (let y = step / 2; y < h; y += step) {
        for (let x = step / 2; x < w; x += step) {
          // Sample 3x3 micro-neighborhood for smooth anti-aliased halftone density
          let rSum = 0, gSum = 0, bSum = 0, aSum = 0, count = 0;
          for (let oy = -1; oy <= 1; oy++) {
            for (let ox = -1; ox <= 1; ox++) {
              const px = Math.max(0, Math.min(w - 1, Math.floor(x + ox)));
              const py = Math.max(0, Math.min(h - 1, Math.floor(y + oy)));
              const idx = (py * w + px) * 4;
              rSum += imgData[idx];
              gSum += imgData[idx + 1];
              bSum += imgData[idx + 2];
              aSum += imgData[idx + 3] / 255;
              count++;
            }
          }
          const r = rSum / count;
          const g = gSum / count;
          const b = bSum / count;
          let alpha = aSum / count;

          if (alpha < 0.08) continue;

          if (doKeyBackdrop) {
            const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
            const blueExcess = b - Math.max(r, g * 0.88);
            if (isBlueBackdrop) {
              // Smooth matte keying for blue ID backdrop
              if (dist < 62 || (blueExcess > 32 && b > 140)) {
                continue;
              }
              if (dist < 92) {
                alpha *= (dist - 62) / 30;
              }
            } else if (bgChroma > 30 && dist < 44) {
              continue;
            }
          }

          // Perceptual luminance with portrait-friendly tonal curve
          const rawLum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const contrasted = Math.pow(Math.max(0, Math.min(1, (rawLum - 0.04) / 0.94)), 1.15);

          // Subtle editorial bottom edge fade so suit shoulders blend gracefully into canvas
          let edgeFade = 1;
          const bottomFadeStart = h * 0.9;
          if (y > bottomFadeStart) {
            edgeFade = Math.max(0, 1 - (y - bottomFadeStart) / (h - bottomFadeStart));
          }

          const maxR = step * 0.48;

          // Light mode (ink on warm paper): darker pixel => larger dark dot (positive print halftone)
          const darkness = (1 - contrasted) * alpha * edgeFade;
          const lightRadius =
            darkness < 0.08
              ? 0
              : Math.max(0.55, Math.min(maxR, Math.pow(darkness, 0.78) * maxR * 1.05));

          // Dark mode (light chalk on warm espresso): brighter pixel => larger light dot (positive lit halftone!)
          // Dark hair/suit retains subtle low-alpha contour dots so silhouette never vanishes or photo-inverts.
          const lightness = Math.pow(contrasted, 1.05) * alpha * edgeFade;
          const darkRadius =
            alpha * edgeFade < 0.1
              ? 0
              : Math.max(
                  0.65,
                  Math.min(maxR * 0.96, (0.22 + lightness * 0.78) * maxR)
                );
          const darkAlpha = Math.max(0.22, Math.min(0.96, 0.24 + lightness * 0.74)) * alpha * edgeFade;

          if (lightRadius === 0 && darkRadius === 0) continue;

          // Mark tie region for optional signal-orange / cyber highlight
          const isAccent =
            y > h * 0.72 &&
            Math.abs(x - w * 0.5) < w * 0.11 &&
            darkness > 0.52;

          nextDots.push({
            bx: x,
            by: y,
            x,
            y,
            vx: 0,
            vy: 0,
            lightRadius,
            darkRadius,
            darkAlpha,
            accent: isAccent,
          });
        }
      }

      dots = nextDots;
    };

    const drawFallbackSilhouette = () => {
      const off = document.createElement('canvas');
      off.width = size;
      off.height = canvasH;
      const sctx = off.getContext('2d');
      if (!sctx) return;
      sctx.fillStyle = '#ffffff';
      sctx.fillRect(0, 0, size, canvasH);
      sctx.fillStyle = '#222222';
      sctx.beginPath();
      sctx.arc(size / 2, canvasH * 0.36, size * 0.2, 0, Math.PI * 2);
      sctx.fill();
      sctx.beginPath();
      sctx.ellipse(size / 2, canvasH * 0.86, size * 0.36, canvasH * 0.24, 0, Math.PI, Math.PI * 2);
      sctx.fill();
      buildDotsFromSampleCanvas(sctx, size, canvasH, false);
    };

    const renderLoop = () => {
      if (cancelled) return;
      ctx.clearRect(0, 0, size, canvasH);
      const isDark = resolvedTheme === 'dark';
      const baseColor = isDark ? '#ecebe7' : '#1e1d1b';
      const signalColor = isDark ? '#f0772d' : '#d55c13';
      const cyberColor = isDark ? '#38bdf8' : '#0284c7';

      const ptr = pointerRef.current;
      const influenceRadius = 48;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (interactive && !reducedMotion) {
          if (ptr.active) {
            const dx = d.x - ptr.x;
            const dy = d.y - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < influenceRadius && dist > 0.1) {
              const force = (1 - dist / influenceRadius) * (repulsion * 0.16);
              d.vx += (dx / dist) * force;
              d.vy += (dy / dist) * force;
            }
          }
          d.vx += (d.bx - d.x) * 0.16;
          d.vy += (d.by - d.y) * 0.16;
          d.vx *= 0.74;
          d.vy *= 0.74;
          d.x += d.vx;
          d.y += d.vy;
        }

        const radius = isDark ? d.darkRadius : d.lightRadius;
        if (radius <= 0.1) continue;

        if (accentMode === 'signal' && d.accent) {
          ctx.fillStyle = signalColor;
          ctx.globalAlpha = 0.95;
        } else if (accentMode === 'cyber' && d.accent) {
          ctx.fillStyle = cyberColor;
          ctx.globalAlpha = 0.95;
        } else {
          ctx.fillStyle = baseColor;
          ctx.globalAlpha = isDark ? d.darkAlpha : 1;
        }

        if (renderStyle === 'pixel') {
          const s = radius * 1.85;
          ctx.fillRect(d.x - s / 2, d.y - s / 2, s, s);
        } else if (renderStyle === 'ascii') {
          const ramp = ' .:-=+*#%@';
          const norm = Math.max(0, Math.min(1, radius / Math.max(1.5, dotPitch * 0.48)));
          const ch = ramp[Math.min(ramp.length - 1, Math.floor(norm * (ramp.length - 1)))];
          ctx.font = `600 ${Math.max(6, Math.round(dotPitch * 1.25))}px ui-monospace, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ch, d.x, d.y);
        } else {
          ctx.beginPath();
          ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (interactive && !reducedMotion) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = canvasH;
      const sctx = off.getContext('2d', { willReadFrequently: true });
      if (!sctx) return;

      // Cover-fit with slight upward framing so head + suit shoulders sit balanced
      const ratio = Math.max(size / img.width, canvasH / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      const dx = (size - dw) / 2;
      const dy = (canvasH - dh) * 0.25;
      sctx.drawImage(img, dx, dy, dw, dh);
      buildDotsFromSampleCanvas(sctx, size, canvasH, removeBackdrop);
      renderLoop();
    };
    img.onerror = () => {
      if (cancelled) return;
      drawFallbackSilhouette();
      renderLoop();
    };
    img.src = effectiveSrc;

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    size,
    canvasH,
    dotPitch,
    repulsion,
    interactive,
    resolvedTheme,
    accentMode,
    renderStyle,
    effectiveSrc,
    removeBackdrop,
    canvasRef,
  ]);

  return (
    <div
      className="relative inline-flex flex-col items-center group select-none"
      onMouseMove={(e) => {
        if (!interactive) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
    >
      <button
        type="button"
        onClick={() => {
          if (propAccentMode) return;
          playSound('pop');
          setLocalSignal((v) => !v);
        }}
        title="移动鼠标扰动点阵 · 点击切换领带信号橙高亮"
        aria-label="交互式半调点阵肖像，点击切换高亮色调"
        className="calibration-frame rounded-xl p-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--signal)]"
      >
        <span className="calibration-corners" aria-hidden="true" />
        <canvas
          ref={canvasRef}
          style={{ width: size, height: canvasH }}
          className="block rounded-lg"
        />
      </button>
      {showHint && !propAccentMode && (
        <span className="mt-1 font-mono text-[10px] text-[var(--gray-7)] opacity-0 group-hover:opacity-100 transition-opacity">
          HALFTONE · 悬停扰动 / 点击切色
        </span>
      )}
    </div>
  );
};
