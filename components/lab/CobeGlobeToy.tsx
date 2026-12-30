import React, { useEffect, useRef, useState } from 'react';
import createGlobe, { Globe } from 'cobe';
import { GlobeHemisphereEast, MapTrifold, Pause, Play } from '@phosphor-icons/react';
import { usePreferences } from '../../context/PreferencesContext';
import { playSound } from '../../utils/sound';

interface CityNode {
  id: string;
  name: string;
  en: string;
  location: [number, number]; // [lat, lng]
  note: string;
}

const CITIES: CityNode[] = [
  { id: 'huizhou', name: '惠州', en: 'Huizhou · Home', location: [23.1118, 114.4162], note: '当前坐标 · 惠州学院软件工程' },
  { id: 'shenzhen', name: '深圳', en: 'Shenzhen', location: [22.5431, 114.0579], note: '大湾区硬件与互联网前沿' },
  { id: 'tokyo', name: '东京', en: 'Tokyo', location: [35.6762, 139.6503], note: 'craftz.dog 与独立开发文化灵感地' },
  { id: 'sf', name: '旧金山', en: 'San Francisco', location: [37.7749, -122.4194], note: 'AI 模型、Vercel 与前端生态发源地' },
  { id: 'london', name: '伦敦', en: 'London', location: [51.5072, -0.1276], note: '欧洲设计工程与开源社区' },
];

function locationToAngles(lat: number, lng: number): [number, number] {
  return [Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2), (lat * Math.PI) / 180];
}

/**
 * EXP: 5KB Open-Source WebGL Dot Globe powered by `shuding/cobe` v2!
 * Features live draggable spin, 3D glowing arcs from Huizhou, click-to-fly city focus,
 * and smooth 3D Globe <-> 2D Flat Map morphing (`flatten: 0 -> 1`).
 */
export const CobeGlobeToy: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = usePreferences();

  const [activeCity, setActiveCity] = useState<CityNode>(CITIES[0]);
  const [autoRotate, setAutoRotate] = useState(true);
  const [flattened, setFlattened] = useState(false);

  const stateRef = useRef({
    phi: locationToAngles(CITIES[0].location[0], CITIES[0].location[1])[0],
    theta: 0.28,
    targetPhi: null as number | null,
    targetTheta: null as number | null,
    flattenVal: 0,
    targetFlatten: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    velPhi: 0,
  });

  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  stateRef.current.targetFlatten = flattened ? 1 : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isDark = resolvedTheme === 'dark';
    const size = 320;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    let globe: Globe | null = null;
    let rafId = 0;

    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: size * dpr,
        height: size * dpr,
        phi: stateRef.current.phi,
        theta: stateRef.current.theta,
        dark: isDark ? 1 : 0,
        diffuse: isDark ? 1.2 : 1.05,
        mapSamples: 14000,
        mapBrightness: isDark ? 5.5 : 4.2,
        mapBaseBrightness: isDark ? 0.08 : 0.04,
        baseColor: isDark ? [0.16, 0.14, 0.12] : [0.96, 0.95, 0.94],
        markerColor: isDark ? [0.94, 0.47, 0.18] : [0.84, 0.36, 0.07],
        glowColor: isDark ? [0.22, 0.16, 0.12] : [0.92, 0.91, 0.89],
        arcColor: isDark ? [0.94, 0.47, 0.18] : [0.84, 0.36, 0.07],
        arcWidth: 0.45,
        arcHeight: 0.28,
        markers: CITIES.map((c, i) => ({
          location: c.location,
          size: i === 0 ? 0.085 : 0.05,
        })),
        arcs: CITIES.slice(1).map((c) => ({
          from: CITIES[0].location,
          to: c.location,
        })),
        flatten: stateRef.current.flattenVal,
      });
    } catch {
      return;
    }

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      const s = stateRef.current;
      // Smoothly interpolate flatten morph
      s.flattenVal += (s.targetFlatten - s.flattenVal) * 0.09;

      if (s.targetPhi !== null && s.targetTheta !== null) {
        const dPhi = s.targetPhi - s.phi;
        const dTheta = s.targetTheta - s.theta;
        s.phi += dPhi * 0.08;
        s.theta += dTheta * 0.08;
        if (Math.abs(dPhi) < 0.005 && Math.abs(dTheta) < 0.005) {
          s.targetPhi = null;
          s.targetTheta = null;
        }
      } else if (!s.dragging) {
        if (Math.abs(s.velPhi) > 0.0005) {
          s.phi += s.velPhi;
          s.velPhi *= 0.93;
        } else if (autoRotateRef.current && !reduced && s.targetFlatten < 0.5) {
          s.phi += 0.0038;
        }
      }

      globe?.update({
        phi: s.phi,
        theta: s.theta,
        flatten: s.flattenVal,
      });

      rafId = window.requestAnimationFrame(tick);
    };

    tick();

    return () => {
      window.cancelAnimationFrame(rafId);
      globe?.destroy();
    };
  }, [resolvedTheme]);

  const flyToCity = (city: CityNode) => {
    playSound('click');
    setActiveCity(city);
    const [phi, theta] = locationToAngles(city.location[0], city.location[1]);
    stateRef.current.targetPhi = phi;
    stateRef.current.targetTheta = Math.max(-0.6, Math.min(0.8, theta));
    stateRef.current.velPhi = 0;
  };

  return (
    <div className="space-y-4">
      <div className="relative rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] blueprint-grid-bg overflow-hidden flex flex-col items-center justify-center py-4 px-3">
        <canvas
          ref={canvasRef}
          style={{ width: 320, height: 320, maxWidth: '100%' }}
          className="cursor-grab active:cursor-grabbing touch-none"
          onPointerDown={(e) => {
            stateRef.current.dragging = true;
            stateRef.current.targetPhi = null;
            stateRef.current.targetTheta = null;
            stateRef.current.lastX = e.clientX;
            stateRef.current.lastY = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!stateRef.current.dragging) return;
            const dx = e.clientX - stateRef.current.lastX;
            const dy = e.clientY - stateRef.current.lastY;
            stateRef.current.phi += dx * 0.008;
            stateRef.current.theta = Math.max(
              -0.75,
              Math.min(0.85, stateRef.current.theta + dy * 0.006)
            );
            stateRef.current.velPhi = dx * 0.004;
            stateRef.current.lastX = e.clientX;
            stateRef.current.lastY = e.clientY;
          }}
          onPointerUp={() => {
            stateRef.current.dragging = false;
          }}
        />

        <span className="pointer-events-none absolute top-3 left-3 px-2 py-0.5 rounded bg-[var(--gray-2)] border border-[var(--gray-4)] font-mono text-[10px] text-[var(--gray-8)]">
          COBE v2 · 5KB WEBGL DOT GLOBE
        </span>

        <div className="text-center mt-1 space-y-0.5">
          <div className="text-[13px] font-semibold text-[var(--gray-12)]">
            {activeCity.name} · <span className="font-mono font-normal text-[var(--signal)]">{activeCity.en}</span>
          </div>
          <div className="text-[11.5px] font-mono-tabular text-[var(--gray-8)]">
            {activeCity.location[0].toFixed(2)}° N, {activeCity.location[1].toFixed(2)}° E · {activeCity.note}
          </div>
        </div>
      </div>

      {/* City Focus Pills & Flatten Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CITIES.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => flyToCity(city)}
              className={`px-2.5 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                activeCity.id === city.id
                  ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                  : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-9)] hover:border-[var(--signal)]'
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[12px]">
          <button
            type="button"
            onClick={() => {
              playSound('switch');
              setFlattened((f) => !f);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border transition-colors cursor-pointer ${
              flattened
                ? 'bg-[var(--signal)] text-white border-[var(--signal)]'
                : 'border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-11)] hover:border-[var(--signal)]'
            }`}
          >
            {flattened ? <GlobeHemisphereEast size={13} /> : <MapTrifold size={13} />}
            <span>{flattened ? '卷回 3D 地球' : '展开平面地图'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('tick');
              setAutoRotate((r) => !r);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-10)] cursor-pointer"
          >
            {autoRotate ? <Pause size={12} /> : <Play size={12} />}
            <span>{autoRotate ? '暂停' : '自转'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
