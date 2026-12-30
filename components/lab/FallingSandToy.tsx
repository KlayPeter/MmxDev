import React, { useEffect, useRef, useState } from 'react';
import {
  Drop,
  Eraser,
  Fire,
  Mountains,
  Pause,
  Play,
  Sparkle,
  Trash,
  Tree,
  Wall,
} from '@phosphor-icons/react';
import { usePreferences } from '../../context/PreferencesContext';
import { playSound } from '../../utils/sound';

// Cell element IDs
const EMPTY = 0;
const SAND = 1;
const WATER = 2;
const STONE = 3;
const FIRE = 4;
const WOOD = 5;
const STEAM = 6;

type ElementId = typeof SAND | typeof WATER | typeof STONE | typeof FIRE | typeof WOOD | typeof EMPTY;

const COLS = 132;
const ROWS = 78;
const CELL_SIZE = 4;

/**
 * EXP: 60fps Cellular Automata Falling Sand Physics Sandbox
 * Supports Sand piling, Water flowing & extinguishing Fire into rising Steam,
 * Fire burning Wood into embers, Stone walls, and one-click Preset Dioramas!
 */
export const FallingSandToy: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = usePreferences();

  const [element, setElement] = useState<ElementId>(SAND);
  const [brushSize, setBrushSize] = useState(3);
  const [paused, setPaused] = useState(false);
  const [particleCount, setParticleCount] = useState(0);

  const gridRef = useRef<Uint8Array>(new Uint8Array(COLS * ROWS));
  const colorVarRef = useRef<Uint8Array>(new Uint8Array(COLS * ROWS));
  const drawingRef = useRef({ active: false, x: 0, y: 0 });
  const hoverRef = useRef({ inside: false, x: 0, y: 0 });
  const elementRef = useRef<ElementId>(element);
  const brushRef = useRef<number>(brushSize);
  const pausedRef = useRef<boolean>(paused);

  elementRef.current = element;
  brushRef.current = brushSize;
  pausedRef.current = paused;

  const seedScene = (preset: 'campfire' | 'hourglass') => {
    const grid = gridRef.current;
    const shade = colorVarRef.current;
    grid.fill(EMPTY);
    shade.fill(0);

    const setCell = (x: number, y: number, type: number) => {
      if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return;
      grid[y * COLS + x] = type;
      shade[y * COLS + x] = Math.floor(Math.random() * 4);
    };

    if (preset === 'hourglass') {
      // Build angled stone funnel
      for (let i = 0; i < 36; i++) {
        const y = 14 + i;
        const leftX = 28 + Math.floor(i * 0.9);
        const rightX = COLS - 28 - Math.floor(i * 0.9);
        if (rightX - leftX > 8) {
          for (let t = 0; t < 2; t++) {
            setCell(leftX + t, y, STONE);
            setCell(rightX - t, y, STONE);
          }
        }
      }
      // Pour sand into top funnel
      for (let y = 10; y < 34; y++) {
        for (let x = 44; x < COLS - 44; x++) {
          if (Math.random() > 0.25 && grid[y * COLS + x] === EMPTY) {
            setCell(x, y, SAND);
          }
        }
      }
      // Side water pool at bottom
      for (let y = ROWS - 10; y < ROWS - 1; y++) {
        for (let x = 6; x < 34; x++) setCell(x, y, WATER);
        for (let x = COLS - 34; x < COLS - 6; x++) setCell(x, y, WATER);
      }
    } else {
      // Campfire & waterfall scene
      // Stone cliff on left
      for (let y = 26; y < 32; y++) {
        for (let x = 6; x < 44; x++) setCell(x, y, STONE);
      }
      // Water reservoir on cliff
      for (let y = 14; y < 26; y++) {
        for (let x = 8; x < 40; x++) setCell(x, y, WATER);
      }
      // Wooden bridge & campfire logs on right
      for (let y = 52; y < 56; y++) {
        for (let x = 66; x < 104; x++) setCell(x, y, WOOD);
      }
      for (let y = 46; y < 52; y++) {
        for (let x = 78; x < 92; x++) {
          if (Math.random() > 0.35) setCell(x, y, FIRE);
        }
      }
      // Sand dunes on right floor
      for (let y = 60; y < ROWS - 1; y++) {
        for (let x = 58; x < COLS - 4; x++) {
          if (Math.random() > 0.15) setCell(x, y, SAND);
        }
      }
    }
  };

  useEffect(() => {
    seedScene('hourglass');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = COLS * CELL_SIZE;
    canvas.height = ROWS * CELL_SIZE;

    const paletteLight: Record<number, string[]> = {
      [SAND]: ['#d99b52', '#cf8f46', '#e0a964', '#c7833a'],
      [WATER]: ['#3898d4', '#2e8bc7', '#4aa8e0', '#257cb5'],
      [STONE]: ['#68655e', '#595650', '#77746d', '#4d4a44'],
      [FIRE]: ['#f0772d', '#ef4444', '#f59e0b', '#fbbf24'],
      [WOOD]: ['#785032', '#6b4428', '#865b3a', '#5d3b22'],
      [STEAM]: ['#c8c5be', '#d6d4cf', '#b8b5ae', '#e2e0da'],
    };

    const paletteDark: Record<number, string[]> = {
      [SAND]: ['#e4a95f', '#d59648', '#edb671', '#c7863a'],
      [WATER]: ['#38bdf8', '#0ea5e9', '#60c8fa', '#0284c7'],
      [STONE]: ['#5c5851', '#4d4943', '#6e6961', '#3f3b36'],
      [FIRE]: ['#ff8c3a', '#f05252', '#fbbf24', '#f0772d'],
      [WOOD]: ['#8d5f3c', '#7c5132', '#9b6b46', '#6b4428'],
      [STEAM]: ['#6e6a63', '#827d75', '#5a5650', '#969189'],
    };

    let rafId = 0;
    let frame = 0;

    const paintAt = (cx: number, cy: number) => {
      const grid = gridRef.current;
      const shade = colorVarRef.current;
      const r = brushRef.current;
      const el = elementRef.current;

      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 1) continue;
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || x >= COLS || y < 0 || y >= ROWS) continue;
          if (el !== EMPTY && el !== STONE && el !== WOOD && Math.random() < 0.25) continue;
          const idx = y * COLS + x;
          if (el === EMPTY || grid[idx] === EMPTY || el === STONE || el === FIRE) {
            grid[idx] = el;
            shade[idx] = Math.floor(Math.random() * 4);
          }
        }
      }
    };

    const stepSimulation = () => {
      const grid = gridRef.current;
      const shade = colorVarRef.current;
      const dirBias = frame % 2 === 0 ? 1 : -1;

      const swap = (a: number, b: number) => {
        const tmp = grid[a];
        grid[a] = grid[b];
        grid[b] = tmp;
        const ts = shade[a];
        shade[a] = shade[b];
        shade[b] = ts;
      };

      // Bottom-up pass for falling elements (Sand, Water)
      for (let y = ROWS - 2; y >= 0; y--) {
        for (let i = 0; i < COLS; i++) {
          const x = dirBias === 1 ? i : COLS - 1 - i;
          const idx = y * COLS + x;
          const cell = grid[idx];

          if (cell === SAND) {
            const below = (y + 1) * COLS + x;
            if (grid[below] === EMPTY || grid[below] === WATER) {
              swap(idx, below);
              continue;
            }
            const d1 = Math.random() < 0.5 ? -1 : 1;
            const b1 = x + d1 >= 0 && x + d1 < COLS ? (y + 1) * COLS + (x + d1) : -1;
            const b2 = x - d1 >= 0 && x - d1 < COLS ? (y + 1) * COLS + (x - d1) : -1;
            if (b1 >= 0 && (grid[b1] === EMPTY || grid[b1] === WATER)) {
              swap(idx, b1);
            } else if (b2 >= 0 && (grid[b2] === EMPTY || grid[b2] === WATER)) {
              swap(idx, b2);
            }
          } else if (cell === WATER) {
            const below = (y + 1) * COLS + x;
            if (grid[below] === EMPTY) {
              swap(idx, below);
              continue;
            }
            if (grid[below] === FIRE) {
              grid[below] = STEAM;
              grid[idx] = EMPTY;
              continue;
            }
            const d1 = Math.random() < 0.5 ? -1 : 1;
            const diag1 = x + d1 >= 0 && x + d1 < COLS ? (y + 1) * COLS + (x + d1) : -1;
            const diag2 = x - d1 >= 0 && x - d1 < COLS ? (y + 1) * COLS + (x - d1) : -1;
            if (diag1 >= 0 && grid[diag1] === EMPTY) {
              swap(idx, diag1);
              continue;
            }
            if (diag2 >= 0 && grid[diag2] === EMPTY) {
              swap(idx, diag2);
              continue;
            }
            // Horizontal flow (up to 2 steps for fluid feel)
            for (const step of [d1, -d1]) {
              const nx = x + step;
              if (nx >= 0 && nx < COLS) {
                const side = y * COLS + nx;
                if (grid[side] === EMPTY) {
                  swap(idx, side);
                  break;
                } else if (grid[side] === FIRE) {
                  grid[side] = STEAM;
                  grid[idx] = EMPTY;
                  break;
                }
              }
            }
          }
        }
      }

      // Top-down pass for rising elements (Fire, Steam)
      for (let y = 1; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const idx = y * COLS + x;
          const cell = grid[idx];
          if (cell === FIRE) {
            if (Math.random() < 0.14) {
              grid[idx] = EMPTY;
              continue;
            }
            shade[idx] = Math.floor(Math.random() * 4);
            // Ignite adjacent wood
            const neighbors = [
              (y - 1) * COLS + x,
              (y + 1) * COLS + x,
              y * COLS + (x - 1),
              y * COLS + (x + 1),
            ];
            for (const n of neighbors) {
              if (n >= 0 && n < COLS * ROWS) {
                if (grid[n] === WOOD && Math.random() < 0.05) {
                  grid[n] = FIRE;
                } else if (grid[n] === WATER) {
                  grid[idx] = STEAM;
                  grid[n] = EMPTY;
                }
              }
            }
            // Flicker upward
            const dx = Math.floor(Math.random() * 3) - 1;
            const nx = Math.max(0, Math.min(COLS - 1, x + dx));
            const up = (y - 1) * COLS + nx;
            if (grid[up] === EMPTY) {
              swap(idx, up);
            }
          } else if (cell === STEAM) {
            if (Math.random() < 0.04 || y <= 1) {
              grid[idx] = EMPTY;
              continue;
            }
            const dx = Math.floor(Math.random() * 3) - 1;
            const nx = Math.max(0, Math.min(COLS - 1, x + dx));
            const up = (y - 1) * COLS + nx;
            if (grid[up] === EMPTY) {
              swap(idx, up);
            }
          }
        }
      }
    };

    const render = () => {
      frame++;
      if (drawingRef.current.active) {
        paintAt(drawingRef.current.x, drawingRef.current.y);
      }
      if (!pausedRef.current) {
        stepSimulation();
      }

      const isDark = resolvedTheme === 'dark';
      ctx.fillStyle = isDark ? '#14120f' : '#f7f7f6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const grid = gridRef.current;
      const shade = colorVarRef.current;
      const pal = isDark ? paletteDark : paletteLight;
      let active = 0;

      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const idx = y * COLS + x;
          const cell = grid[idx];
          if (cell === EMPTY) continue;
          active++;
          const shades = pal[cell];
          ctx.fillStyle = shades[shade[idx] % shades.length];
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
      }

      if (hoverRef.current.inside) {
        const cx = (hoverRef.current.x + 0.5) * CELL_SIZE;
        const cy = (hoverRef.current.y + 0.5) * CELL_SIZE;
        const radius = (brushRef.current + 0.5) * CELL_SIZE;
        const el = elementRef.current;
        const ringColor =
          el === EMPTY
            ? isDark
              ? 'rgba(236, 235, 231, 0.75)'
              : 'rgba(30, 29, 27, 0.75)'
            : pal[el]?.[0] ?? '#f0772d';

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = 1.5;
        if (el === EMPTY) {
          ctx.setLineDash([4, 3]);
        }
        ctx.stroke();
        ctx.fillStyle = el === EMPTY ? 'rgba(255,255,255,0.06)' : `${ringColor}22`;
        ctx.fill();
        ctx.restore();
      }

      if (frame % 15 === 0) {
        setParticleCount(active);
      }

      rafId = window.requestAnimationFrame(render);
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 1 : -1;
      setBrushSize((prev) => {
        const next = Math.max(1, Math.min(6, prev + delta));
        if (next !== prev) playSound('tick');
        return next;
      });
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    render();
    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [resolvedTheme]);

  const updatePointerCell = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * COLS);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * ROWS);
    const cx = Math.max(0, Math.min(COLS - 1, x));
    const cy = Math.max(0, Math.min(ROWS - 1, y));
    drawingRef.current.x = cx;
    drawingRef.current.y = cy;
    hoverRef.current.x = cx;
    hoverRef.current.y = cy;
  };

  const tools: { id: ElementId; label: string; color: string; icon: React.ReactNode }[] = [
    { id: SAND, label: '沙子', color: '#d99b52', icon: <Mountains size={13} /> },
    { id: WATER, label: '水流', color: '#38bdf8', icon: <Drop size={13} /> },
    { id: FIRE, label: '火焰', color: '#f0772d', icon: <Fire size={13} /> },
    { id: WOOD, label: '木头', color: '#8d5f3c', icon: <Tree size={13} /> },
    { id: STONE, label: '石墙', color: '#767472', icon: <Wall size={13} /> },
    { id: EMPTY, label: '橡皮', color: '#a1a1aa', icon: <Eraser size={13} /> },
  ];

  return (
    <div className="space-y-4">
      <div className="relative rounded-xl border border-[var(--gray-4)] overflow-hidden bg-[var(--gray-1)]">
        <canvas
          ref={canvasRef}
          className="w-full h-auto block cursor-crosshair touch-none"
          style={{ aspectRatio: `${COLS} / ${ROWS}`, imageRendering: 'pixelated' }}
          onPointerEnter={(e) => {
            hoverRef.current.inside = true;
            updatePointerCell(e);
          }}
          onPointerLeave={() => {
            hoverRef.current.inside = false;
            drawingRef.current.active = false;
          }}
          onPointerDown={(e) => {
            hoverRef.current.inside = true;
            drawingRef.current.active = true;
            updatePointerCell(e);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            hoverRef.current.inside = true;
            updatePointerCell(e);
          }}
          onPointerUp={() => {
            drawingRef.current.active = false;
          }}
        />
        <span className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[var(--gray-1)]/85 backdrop-blur-sm border border-[var(--gray-4)] font-mono-tabular text-[10px] text-[var(--gray-9)]">
          CELLULAR AUTOMATA · {particleCount} PARTICLES
        </span>
        <span className="pointer-events-none hidden sm:inline-block absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-[var(--gray-1)]/85 backdrop-blur-sm border border-[var(--gray-4)] font-mono text-[10px] text-[var(--gray-8)]">
          滚轮调笔刷 ({brushSize})
        </span>
      </div>

      {/* Tool Palette & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {tools.map((t) => {
            const active = element === t.id;
            return (
              <button
                key={t.label}
                type="button"
                onClick={() => {
                  playSound('tick');
                  setElement(t.id);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                    : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-10)] hover:border-[var(--gray-6)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: t.color }}
                />
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--gray-8)]">
            <span>笔刷 {brushSize}</span>
            <input
              type="range"
              min={1}
              max={6}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-16 accent-[var(--signal)]"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              seedScene('hourglass');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-10)] hover:border-[var(--signal)] cursor-pointer"
          >
            <Sparkle size={12} />
            <span>沙漏</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              seedScene('campfire');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-10)] hover:border-[var(--signal)] cursor-pointer"
          >
            <Fire size={12} />
            <span>瀑布篝火</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('tick');
              setPaused((p) => !p);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-10)] cursor-pointer"
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
            <span>{paused ? '继续' : '暂停'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              gridRef.current.fill(EMPTY);
              setParticleCount(0);
            }}
            aria-label="清空画布"
            className="p-1.5 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-8)] hover:text-red-500 cursor-pointer"
          >
            <Trash size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
