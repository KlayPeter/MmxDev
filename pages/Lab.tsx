import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Broadcast,
  Cube,
  DotsNine,
  DownloadSimple,
  Flask,
  GlobeHemisphereEast,
  Mountains,
  Pause,
  Play,
  SpeakerHigh,
  Sparkle,
  UploadSimple,
  Waveform,
} from '@phosphor-icons/react';
import { PageBanner } from '../components/PageBanner';
import { HalftonePortrait, HalftoneRenderStyle } from '../components/HalftonePortrait';
import { CobeGlobeToy } from '../components/lab/CobeGlobeToy';
import { FallingSandToy } from '../components/lab/FallingSandToy';
import { SkillHubPanel } from '../components/lab/SkillHubPanel';
import { HotRadarPanel } from '../components/lab/HotRadarPanel';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { usePreferences } from '../context/PreferencesContext';
import { useToast } from '../context/ToastContext';
import { playSound, SoundKind } from '../utils/sound';

type LabTab = 'toys' | 'skills' | 'radar';
type ToyId = 'globe' | 'sand' | 'halftone' | 'holo' | 'tactile';
type ShapeKind = 'icosahedron' | 'tesseract' | 'torus';

/**
 * Upgraded EXP 04: 3D/4D Wireframe Holo-Projection Canvas with angular momentum inertia flick!
 */
const Holo3DCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = usePreferences();
  const [shape, setShape] = useState<ShapeKind>('tesseract');
  const [autoSpin, setAutoSpin] = useState(true);
  const [showVertices, setShowVertices] = useState(true);
  const [fov, setFov] = useState(340);

  const dragRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    rotX: 0.45,
    rotY: 0.65,
    rotW: 0,
    velX: 0,
    velY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 480;
    const height = 290;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const buildGeometry = (kind: ShapeKind) => {
      if (kind === 'tesseract') {
        const verts: [number, number, number, number][] = [];
        for (let i = 0; i < 16; i++) {
          verts.push([
            i & 1 ? 1 : -1,
            i & 2 ? 1 : -1,
            i & 4 ? 1 : -1,
            i & 8 ? 1 : -1,
          ]);
        }
        const edges: [number, number][] = [];
        for (let i = 0; i < 16; i++) {
          for (let j = i + 1; j < 16; j++) {
            const diff = i ^ j;
            if (diff && (diff & (diff - 1)) === 0) edges.push([i, j]);
          }
        }
        return { verts, edges, is4D: true };
      }

      if (kind === 'icosahedron') {
        const phi = (1 + Math.sqrt(5)) / 2;
        const raw: [number, number, number][] = [
          [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
          [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
          [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
        ];
        const verts: [number, number, number, number][] = raw.map(([x, y, z]) => {
          const len = Math.hypot(x, y, z);
          return [(x / len) * 1.45, (y / len) * 1.45, (z / len) * 1.45, 0];
        });
        const edges: [number, number][] = [];
        for (let i = 0; i < verts.length; i++) {
          for (let j = i + 1; j < verts.length; j++) {
            const d = Math.hypot(
              verts[i][0] - verts[j][0],
              verts[i][1] - verts[j][1],
              verts[i][2] - verts[j][2]
            );
            if (d < 1.65) edges.push([i, j]);
          }
        }
        return { verts, edges, is4D: false };
      }

      const R = 1.15;
      const r = 0.45;
      const segU = 18;
      const segV = 10;
      const verts: [number, number, number, number][] = [];
      const edges: [number, number][] = [];
      for (let i = 0; i < segU; i++) {
        const u = (i / segU) * Math.PI * 2;
        for (let j = 0; j < segV; j++) {
          const v = (j / segV) * Math.PI * 2;
          verts.push([
            (R + r * Math.cos(v)) * Math.cos(u),
            (R + r * Math.cos(v)) * Math.sin(u),
            r * Math.sin(v),
            0,
          ]);
          const idx = i * segV + j;
          edges.push(
            [idx, ((i + 1) % segU) * segV + j],
            [idx, i * segV + ((j + 1) % segV)]
          );
        }
      }
      return { verts, edges, is4D: false };
    };

    const geom = buildGeometry(shape);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const d = dragRef.current;

      if (!d.dragging) {
        if (Math.abs(d.velX) > 0.0005 || Math.abs(d.velY) > 0.0005) {
          d.rotY += d.velY;
          d.rotX += d.velX;
          d.velX *= 0.94;
          d.velY *= 0.94;
        } else if (autoSpin && !reduced) {
          d.rotY += 0.0085;
          d.rotX += 0.0038;
        }
        if (geom.is4D && autoSpin && !reduced) d.rotW += 0.01;
      }

      const cosX = Math.cos(d.rotX), sinX = Math.sin(d.rotX);
      const cosY = Math.cos(d.rotY), sinY = Math.sin(d.rotY);
      const cosW = Math.cos(d.rotW), sinW = Math.sin(d.rotW);

      const projected = geom.verts.map(([vx, vy, vz, vw]) => {
        let x = vx, y = vy, z = vz, w = vw;
        if (geom.is4D) {
          const nx = x * cosW - w * sinW;
          const nw = x * sinW + w * cosW;
          x = nx;
          w = nw;
          const wScale = 2.1 / (3.1 - w);
          x *= wScale;
          y *= wScale;
          z *= wScale;
        }
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;

        const scale = fov / (fov + z2 * 70 + 260);
        return {
          sx: width / 2 + x1 * 96 * scale,
          sy: height / 2 + y2 * 96 * scale,
          depth: z2,
        };
      });

      const isDark = resolvedTheme === 'dark';
      const edgeColor = isDark ? 'rgba(236, 235, 231, 0.36)' : 'rgba(30, 29, 27, 0.32)';
      const signalColor = isDark ? '#f0772d' : '#d55c13';

      ctx.lineWidth = 1.15;
      for (let i = 0; i < geom.edges.length; i++) {
        const [a, b] = geom.edges[i];
        const pa = projected[a];
        const pb = projected[b];
        const avgDepth = (pa.depth + pb.depth) / 2;
        ctx.strokeStyle = avgDepth < -0.35 ? signalColor : edgeColor;
        ctx.globalAlpha = Math.max(0.2, Math.min(0.95, 0.72 - avgDepth * 0.2));
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }

      if (showVertices) {
        ctx.globalAlpha = 1;
        for (let i = 0; i < projected.length; i++) {
          const p = projected[i];
          const isFront = p.depth < -0.2;
          ctx.fillStyle = isFront ? signalColor : isDark ? '#ecebe7' : '#1e1d1b';
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, isFront ? 2.6 : 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    render();
    return () => window.cancelAnimationFrame(rafId);
  }, [shape, autoSpin, showVertices, fov, resolvedTheme]);

  return (
    <div className="space-y-4">
      <div className="relative rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] blueprint-grid-bg overflow-hidden flex items-center justify-center">
        <canvas
          ref={canvasRef}
          style={{ width: '100%', maxWidth: 480, height: 290 }}
          className="cursor-grab active:cursor-grabbing touch-none"
          onPointerDown={(e) => {
            dragRef.current.dragging = true;
            dragRef.current.lastX = e.clientX;
            dragRef.current.lastY = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.dragging) return;
            const dx = e.clientX - dragRef.current.lastX;
            const dy = e.clientY - dragRef.current.lastY;
            dragRef.current.rotY += dx * 0.012;
            dragRef.current.rotX += dy * 0.012;
            dragRef.current.velY = dx * 0.008;
            dragRef.current.velX = dy * 0.008;
            dragRef.current.lastX = e.clientX;
            dragRef.current.lastY = e.clientY;
          }}
          onPointerUp={() => {
            dragRef.current.dragging = false;
          }}
        />
        <span className="pointer-events-none absolute top-3 left-3 font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-8)]">
          FLICK WITH INERTIA · {shape.toUpperCase()}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'tesseract', label: '4D 超立方体' },
              { id: 'icosahedron', label: '二十面体' },
              { id: 'torus', label: '环形曲面' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playSound('switch');
                setShape(item.id);
              }}
              className={`px-2.5 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                shape === item.id
                  ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                  : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-9)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-[12px]">
          <button
            type="button"
            onClick={() => {
              playSound('tick');
              setAutoSpin((s) => !s);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-10)] cursor-pointer"
          >
            {autoSpin ? <Pause size={12} /> : <Play size={12} />}
            <span>{autoSpin ? '暂停' : '自动'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('tick');
              setShowVertices((v) => !v);
            }}
            className="px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-10)] cursor-pointer"
          >
            顶点: {showVertices ? '显' : '隐'}
          </button>
          <label className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--gray-8)]">
            <span>FOV</span>
            <input
              type="range"
              min={180}
              max={520}
              value={fov}
              onChange={(e) => setFov(Number(e.target.value))}
              className="w-20 accent-[var(--signal)]"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

const TactileAudioLab: React.FC = () => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [lastSound, setLastSound] = useState<string>('点击任意键帽试听合成音效');

  const keys: { kind: SoundKind; label: string; desc: string }[] = [
    { kind: 'tick', label: 'TICK', desc: '指针轻触' },
    { kind: 'click', label: 'CLICK', desc: '机械轴体' },
    { kind: 'pop', label: 'POP', desc: '气泡弹出' },
    { kind: 'switch', label: 'SWITCH', desc: '拨片切换' },
    { kind: 'chime', label: 'CHIME', desc: '任务达成' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          setTilt({
            rx: (0.5 - py) * 16,
            ry: (px - 0.5) * 16,
            gx: px * 100,
            gy: py * 100,
          });
        }}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
        style={{ perspective: '800px' }}
        className="flex items-center justify-center p-4 rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] blueprint-grid-bg"
      >
        <div
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            backgroundImage: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, var(--signal-soft), transparent 62%)`,
          }}
          className="calibration-frame w-full max-w-[260px] rounded-2xl border border-[var(--gray-5)] bg-[var(--gray-2)] p-5 shadow-md transition-transform duration-150 ease-out"
        >
          <span className="calibration-corners" aria-hidden="true" />
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--gray-7)] mb-6">
            <span>MMX · CRAFT CARD</span>
            <span className="text-[var(--signal)]">3D TILT</span>
          </div>
          <div className="text-[16px] font-semibold text-[var(--gray-12)] tracking-tight">
            移动指针感受透视倾斜
          </div>
          <p className="text-[12px] text-[var(--gray-8)] mt-1.5 leading-relaxed">
            实时计算光标相对坐标，驱动 CSS 3D 矩阵与径向聚光灯。
          </p>
          <div className="mt-4 pt-3 hairline-dashed-t font-mono-tabular text-[10.5px] text-[var(--gray-7)] flex justify-between">
            <span>RX {tilt.rx.toFixed(1)}°</span>
            <span>RY {tilt.ry.toFixed(1)}°</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] p-4 flex flex-col justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--signal)]">
            <SpeakerHigh size={13} weight="bold" aria-hidden="true" />
            <span>WEB AUDIO API SYNTH</span>
          </div>
          <p className="text-[12.5px] text-[var(--gray-8)]">{lastSound}</p>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {keys.map((k) => (
            <button
              key={k.kind}
              type="button"
              onClick={() => {
                playSound(k.kind, true);
                setLastSound(`播放合成音：${k.label}（${k.desc}）`);
              }}
              className="group flex flex-col items-center justify-center py-3 px-1 rounded-xl border border-[var(--gray-4)] bg-[var(--gray-2)] shadow-[0_3px_0_var(--gray-4)] active:translate-y-[2px] active:shadow-[0_1px_0_var(--gray-4)] hover:border-[var(--signal-border)] transition-all cursor-pointer"
            >
              <span className="font-mono text-[10px] font-semibold text-[var(--gray-12)] group-hover:text-[var(--signal)]">
                {k.label}
              </span>
              <span className="text-[9.5px] text-[var(--gray-7)] mt-1">{k.desc}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const Lab: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const tabParam = searchParams.get('tab');
  const initialTab: LabTab =
    tabParam === 'skills' || tabParam === 'radar' ? tabParam : 'toys';

  const [activeTab, setActiveTab] = useState<LabTab>(initialTab);
  const [activeToy, setActiveToy] = useState<ToyId>('globe');

  // Halftone Studio states
  const [dotPitch, setDotPitch] = useState(4.2);
  const [repulsion, setRepulsion] = useState(20);
  const [accentMode, setAccentMode] = useState<'mono' | 'signal' | 'cyber'>('mono');
  const [renderStyle, setRenderStyle] = useState<HalftoneRenderStyle>('dots');
  const [removeBackdrop, setRemoveBackdrop] = useState(true);
  const [customImg, setCustomImg] = useState<string | null>(null);
  const halftoneCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const t = searchParams.get('tab');
    const resolved: LabTab = t === 'skills' || t === 'radar' ? t : 'toys';
    if (resolved !== activeTab) setActiveTab(resolved);
  }, [searchParams, activeTab]);

  const switchTab = (tab: LabTab) => {
    playSound('switch');
    setActiveTab(tab);
    setSearchParams(tab === 'toys' ? {} : { tab });
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        playSound('chime');
        setCustomImg(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadHalftone = () => {
    const canvas = halftoneCanvasRef.current;
    if (!canvas) return;
    playSound('pop');
    const url = canvas.toDataURL('image/png');
    const filename = `mmx-${renderStyle}-portrait.png`;
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast({ text: `已导出点阵肖像 ${filename}`, tone: 'success' });
  };

  const TOYS: {
    id: ToyId;
    code: string;
    title: string;
    tag: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'globe',
      code: 'EXP 01',
      title: '3D 点阵地球仪',
      tag: 'COBE 5KB WebGL',
      desc: '基于 Vercel 开源 shuding/cobe v2，带惠州出发的 3D 航线弧、点击飞跃城市与「展开平面地图」变形。',
      icon: <GlobeHemisphereEast size={16} weight="duotone" />,
    },
    {
      id: 'sand',
      code: 'EXP 02',
      title: '像素落沙物理沙盒',
      tag: '元胞自动机',
      desc: '挥洒沙子、水流、火焰、木头与石墙，实时模拟沙粒堆积、水流灭火生雾、火焰引燃木头。',
      icon: <Mountains size={16} weight="duotone" />,
    },
    {
      id: 'halftone',
      code: 'EXP 03',
      title: '点阵 / 像素 / ASCII 工坊',
      tag: 'Canvas 采样',
      desc: '实时切换圆点半调、像素块与 ASCII 字符画三种艺术风格，支持抠蓝底、传图与导出 PNG。',
      icon: <DotsNine size={16} weight="bold" />,
    },
    {
      id: 'holo',
      code: 'EXP 04',
      title: '3D / 4D 全息投影仪',
      tag: '惯性甩动',
      desc: '纯 Canvas 透视投影引擎，拖拽带物理角动量惯性甩动，支持 4D 超立方体（Tesseract）实时旋转。',
      icon: <Cube size={16} weight="duotone" />,
    },
    {
      id: 'tactile',
      code: 'EXP 05',
      title: '触感卡片 & 音效台',
      tag: 'Web Audio API',
      desc: '3D 透视校准卡片叠加 5 键实时波形合成机械音效面板。',
      icon: <Waveform size={16} weight="duotone" />,
    },
  ];

  const currentToyMeta = TOYS.find((t) => t.id === activeToy) ?? TOYS[0];

  return (
    <div>
      <PageBanner
        title="实验室 Lab 2.0"
        subtitle="集合开源互动玩具、我平时常用的 AI Skill 装备库与实时排行，以及免 Key 直连的每日全球技术热点雷达。"
        badge="5 玩具 · Skill榜 · 热点雷达"
        blueprint
      />

      {/* Lab 2.0 Three-Pillar Spring-Sliding Tab Switcher */}
      <SegmentedTabs
        layoutId="lab-main-tabs"
        ariaLabel="实验室三大板块"
        variant="bar"
        className="mb-8"
        value={activeTab}
        onChange={switchTab}
        items={[
          { id: 'toys', label: '互动玩具站', icon: <Flask size={14} />, badge: TOYS.length },
          { id: 'skills', label: 'Skill 装备库 & 排行', icon: <Sparkle size={14} />, badge: 'LIVE' },
          { id: 'radar', label: '技术热点雷达', icon: <Broadcast size={14} />, badge: 'FREE' },
        ]}
      />

      {/* TAB 1: INTERACTIVE TOYS GALLERY + FOCUSED STAGE */}
      {activeTab === 'toys' && (
        <div className="space-y-6">
          {/* Compact Toy Index Selector Strip (scales cleanly as you add 10+ toys!) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {TOYS.map((toy) => {
              const active = activeToy === toy.id;
              return (
                <button
                  key={toy.id}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setActiveToy(toy.id);
                  }}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-[var(--signal)] bg-[var(--surface-1)] shadow-xs'
                      : 'border-[var(--gray-4)] bg-[var(--gray-1)] hover:border-[var(--gray-6)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="font-mono text-[10px] text-[var(--gray-7)]">{toy.code}</span>
                    <span className={active ? 'text-[var(--signal)]' : 'text-[var(--gray-8)]'}>
                      {toy.icon}
                    </span>
                  </div>
                  <div className="text-[12.5px] font-semibold text-[var(--gray-12)] leading-snug">
                    {toy.title}
                  </div>
                  <div className="font-mono text-[10px] text-[var(--gray-7)] mt-0.5 truncate">
                    {toy.tag}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Focused Interactive Stage */}
          <section className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 hairline-dashed-b">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] flex items-center justify-center text-[var(--signal)] shrink-0">
                  {currentToyMeta.icon}
                </span>
                <div>
                  <h2 className="text-[16px] font-semibold text-[var(--gray-12)]">
                    {currentToyMeta.code} · {currentToyMeta.title}
                  </h2>
                  <p className="text-[12.5px] text-[var(--gray-8)]">{currentToyMeta.desc}</p>
                </div>
              </div>
              {activeToy === 'halftone' && (
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] hover:border-[var(--signal)] text-[12px] text-[var(--gray-11)] cursor-pointer transition-colors w-fit shrink-0">
                  <UploadSimple size={14} aria-hidden="true" />
                  <span>{customImg ? '换一张图' : '上传图片转换'}</span>
                  <input type="file" accept="image/*" onChange={handleUploadImage} className="sr-only" />
                </label>
              )}
            </div>

            {activeToy === 'globe' && <CobeGlobeToy />}
            {activeToy === 'sand' && <FallingSandToy />}
            {activeToy === 'holo' && <Holo3DCanvas />}
            {activeToy === 'tactile' && <TactileAudioLab />}
            {activeToy === 'halftone' && (
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] p-3 flex items-center justify-center">
                  <HalftonePortrait
                    size={210}
                    dotPitch={dotPitch}
                    repulsion={repulsion}
                    accentMode={accentMode}
                    renderStyle={renderStyle}
                    removeBackdrop={removeBackdrop}
                    customImageSrc={customImg}
                    showHint={false}
                    canvasExportRef={halftoneCanvasRef}
                  />
                </div>

                <div className="flex-1 w-full space-y-4">
                  {/* 3-Style Switcher: Dots / Pixel / ASCII */}
                  <div className="space-y-1.5">
                    <div className="font-mono text-[11.5px] text-[var(--gray-9)]">渲染风格</div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {(
                        [
                          { id: 'dots', label: '圆形半调点阵' },
                          { id: 'pixel', label: '复古像素方块' },
                          { id: 'ascii', label: 'ASCII 字符画' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            playSound('switch');
                            setRenderStyle(st.id);
                          }}
                          className={`px-3 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                            renderStyle === st.id
                              ? 'bg-[var(--signal)] text-white'
                              : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-9)]'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="block space-y-1.5">
                    <div className="flex justify-between font-mono text-[11.5px] text-[var(--gray-9)]">
                      <span>点阵间距 (Pitch)</span>
                      <span>{dotPitch.toFixed(1)}px</span>
                    </div>
                    <input
                      type="range"
                      min={3.4}
                      max={9}
                      step={0.2}
                      value={dotPitch}
                      onChange={(e) => setDotPitch(Number(e.target.value))}
                      className="w-full accent-[var(--signal)]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <div className="flex justify-between font-mono text-[11.5px] text-[var(--gray-9)]">
                      <span>光标磁力扰动 (Repulsion)</span>
                      <span>{repulsion}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={48}
                      value={repulsion}
                      onChange={(e) => setRepulsion(Number(e.target.value))}
                      className="w-full accent-[var(--signal)]"
                    />
                  </label>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] text-[var(--gray-9)]">
                      智能抠纯色背景（蓝底透明化）
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('switch');
                        setRemoveBackdrop((v) => !v);
                      }}
                      className={`px-3 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                        removeBackdrop
                          ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                          : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-9)]'
                      }`}
                    >
                      {removeBackdrop ? '已开启' : '已关闭'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    {(
                      [
                        { id: 'mono', label: '纯粹黑白' },
                        { id: 'signal', label: '信号橙点缀' },
                        { id: 'cyber', label: '赛博蓝点缀' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          playSound('switch');
                          setAccentMode(m.id);
                        }}
                        className={`px-3 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                          accentMode === m.id
                            ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                            : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-9)]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleDownloadHalftone}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[12px] text-[var(--gray-11)] hover:border-[var(--signal)] cursor-pointer"
                    >
                      <DownloadSimple size={13} aria-hidden="true" />
                      <span>导出 PNG</span>
                    </button>
                    {customImg && (
                      <button
                        type="button"
                        onClick={() => {
                          playSound('tick');
                          setCustomImg(null);
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11.5px] font-mono text-[var(--signal)] hover:underline cursor-pointer"
                      >
                        恢复默认肖像
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: PERSONAL SKILL ARSENAL & LIVE OPEN-SOURCE SKILL LEADERBOARD */}
      {activeTab === 'skills' && <SkillHubPanel />}

      {/* TAB 3: LIVE FREE TECH & AI HOT RADAR */}
      {activeTab === 'radar' && <HotRadarPanel />}
    </div>
  );
};

export default Lab;
