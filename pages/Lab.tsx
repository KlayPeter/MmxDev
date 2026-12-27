import React, { useEffect, useRef, useState } from 'react';
import {
  Cube,
  DotsNine,
  DownloadSimple,
  Pause,
  Play,
  SpeakerHigh,
  UploadSimple,
  Waveform,
} from '@phosphor-icons/react';
import { PageBanner } from '../components/PageBanner';
import { HalftonePortrait } from '../components/HalftonePortrait';
import { CrosshairDivider } from '../components/ArchitecturalFrame';
import { usePreferences } from '../context/PreferencesContext';
import { playSound, SoundKind } from '../utils/sound';

type ShapeKind = 'icosahedron' | 'tesseract' | 'torus';

/**
 * EXP 02: Zero-dependency 60fps 3D & 4D Wireframe Holo-Projection Canvas
 * Supports dragging to orbit, auto-spin, and 4D hypercube (Tesseract) projection!
 */
const Holo3DCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = usePreferences();
  const [shape, setShape] = useState<ShapeKind>('tesseract');
  const [autoSpin, setAutoSpin] = useState(true);
  const [showVertices, setShowVertices] = useState(true);
  const [fov, setFov] = useState(340);

  const dragRef = useRef({ dragging: false, lastX: 0, lastY: 0, rotX: 0.45, rotY: 0.65, rotW: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 460;
    const height = 280;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Geometry builders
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
            if (diff && (diff & (diff - 1)) === 0) {
              edges.push([i, j]);
            }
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

      // Torus wireframe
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
          const x = (R + r * Math.cos(v)) * Math.cos(u);
          const y = (R + r * Math.cos(v)) * Math.sin(u);
          const z = r * Math.sin(v);
          verts.push([x, y, z, 0]);
          const idx = i * segV + j;
          const nextU = ((i + 1) % segU) * segV + j;
          const nextV = i * segV + ((j + 1) % segV);
          edges.push([idx, nextU], [idx, nextV]);
        }
      }
      return { verts, edges, is4D: false };
    };

    const geom = buildGeometry(shape);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (autoSpin && !dragRef.current.dragging && !reduced) {
        dragRef.current.rotY += 0.009;
        dragRef.current.rotX += 0.004;
        if (geom.is4D) dragRef.current.rotW += 0.011;
      }

      const { rotX, rotY, rotW } = dragRef.current;
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosW = Math.cos(rotW), sinW = Math.sin(rotW);

      const projected = geom.verts.map(([vx, vy, vz, vw]) => {
        let x = vx, y = vy, z = vz, w = vw;
        if (geom.is4D) {
          // Rotate XW & ZW planes in 4D
          const nx = x * cosW - w * sinW;
          const nw = x * sinW + w * cosW;
          x = nx;
          w = nw;
          const wScale = 2.1 / (3.1 - w);
          x *= wScale;
          y *= wScale;
          z *= wScale;
        }
        // 3D Y rotation
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        // 3D X rotation
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;

        const scale = fov / (fov + z2 * 70 + 260);
        return {
          sx: width / 2 + x1 * 92 * scale,
          sy: height / 2 + y2 * 92 * scale,
          depth: z2,
        };
      });

      const isDark = resolvedTheme === 'dark';
      const edgeColor = isDark ? 'rgba(236, 235, 231, 0.36)' : 'rgba(30, 29, 27, 0.32)';
      const signalColor = isDark ? '#f0772d' : '#d55c13';

      // Draw edges
      ctx.lineWidth = 1.1;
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

      // Draw vertex calibration dots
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
          style={{ width: '100%', maxWidth: 460, height: 280 }}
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
            dragRef.current.lastX = e.clientX;
            dragRef.current.lastY = e.clientY;
          }}
          onPointerUp={() => {
            dragRef.current.dragging = false;
          }}
        />
        <span className="pointer-events-none absolute top-3 left-3 font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-8)]">
          DRAG TO ORBIT · {shape.toUpperCase()}
        </span>
      </div>

      {/* Controls */}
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
                  : 'border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-9)]'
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
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-10)] cursor-pointer"
          >
            {autoSpin ? <Pause size={12} /> : <Play size={12} />}
            <span>{autoSpin ? '暂停旋转' : '自动旋转'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('tick');
              setShowVertices((v) => !v);
            }}
            className="px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-10)] cursor-pointer"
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

/**
 * EXP 03: Tactile 3D Perspective Tilt Card + Web Audio Mechanical Soundpad
 */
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
      {/* 3D Tilt Calibration Card */}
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

      {/* Mechanical Soundpad */}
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
  const [dotPitch, setDotPitch] = useState(4.2);
  const [repulsion, setRepulsion] = useState(20);
  const [accentMode, setAccentMode] = useState<'mono' | 'signal' | 'cyber'>('mono');
  const [removeBackdrop, setRemoveBackdrop] = useState(true);
  const [customImg, setCustomImg] = useState<string | null>(null);
  const halftoneCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleDownloadHalftone = () => {
    const canvas = halftoneCanvasRef.current;
    if (!canvas) return;
    playSound('pop');
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mmx-halftone-portrait.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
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

  return (
    <div>
      <PageBanner
        title="新奇实验室"
        subtitle="这里专门存放各种奇思妙想、轻量化 3D / Canvas 创意编码与微交互玩具。模块化扩展结构，后续想到什么好玩意儿随时加进来。"
        badge="3 个可玩实验"
        blueprint
      />

      <div className="space-y-12">
        {/* EXP 01: Halftone Matrix Studio */}
        <section className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] flex items-center justify-center text-[var(--signal)]">
                <DotsNine size={18} weight="bold" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[16px] font-semibold text-[var(--gray-12)]">
                  EXP 01 · 半调点阵肖像工坊（Halftone Matrix Studio）
                </h2>
                <p className="text-[12.5px] text-[var(--gray-8)]">
                  可实时调节点距、鼠标排斥力与色调，甚至上传你自己的头像生成专属交互点阵！
                </p>
              </div>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] hover:border-[var(--signal)] text-[12px] text-[var(--gray-11)] cursor-pointer transition-colors w-fit shrink-0">
              <UploadSimple size={14} aria-hidden="true" />
              <span>{customImg ? '换一张图' : '上传图片转换'}</span>
              <input type="file" accept="image/*" onChange={handleUploadImage} className="sr-only" />
            </label>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] p-3 flex items-center justify-center">
              <HalftonePortrait
                size={210}
                dotPitch={dotPitch}
                repulsion={repulsion}
                accentMode={accentMode}
                removeBackdrop={removeBackdrop}
                customImageSrc={customImg}
                showHint={false}
                canvasExportRef={halftoneCanvasRef}
              />
            </div>

            <div className="flex-1 w-full space-y-4">
              <label className="block space-y-1.5">
                <div className="flex justify-between font-mono text-[11.5px] text-[var(--gray-9)]">
                  <span>点阵间距 (Dot Pitch)</span>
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

              <div className="space-y-1.5">
                <div className="font-mono text-[11.5px] text-[var(--gray-9)]">高亮色系</div>
                <div className="flex items-center gap-2 flex-wrap">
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
          </div>
        </section>

        <CrosshairDivider />

        {/* EXP 02: 3D/4D Wireframe Holo-Projection */}
        <section className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] flex items-center justify-center text-[var(--signal)]">
              <Cube size={18} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--gray-12)]">
                EXP 02 · 3D / 4D 线框全息投影仪（Holo Wireframe）
              </h2>
              <p className="text-[12.5px] text-[var(--gray-8)]">
                零外部图形重库，纯 Canvas 透视投影引擎。支持鼠标拖拽旋转 4D 超立方体（Tesseract）、二十面体与环形曲面。
              </p>
            </div>
          </div>
          <Holo3DCanvas />
        </section>

        <CrosshairDivider />

        {/* EXP 03: Tactile 3D Tilt & Web Audio Synth */}
        <section className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] flex items-center justify-center text-[var(--signal)]">
              <Waveform size={18} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--gray-12)]">
                EXP 03 · 触感透视卡片 & 机械音效合成台
              </h2>
              <p className="text-[12.5px] text-[var(--gray-8)]">
                体验本站内置的 Web Audio API 实时波形合成微音效与 3D 透视校准卡片。
              </p>
            </div>
          </div>
          <TactileAudioLab />
        </section>
      </div>
    </div>
  );
};

export default Lab;
