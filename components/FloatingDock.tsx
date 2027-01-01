import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  MotionValue,
} from 'motion/react';
import {
  Aperture,
  ArrowUp,
  Broadcast,
  Command,
  Cube,
  Desktop,
  Flask,
  GridFour,
  Moon,
  PenNib,
  SlidersHorizontal,
  SpeakerHigh,
  SpeakerSlash,
  Sun,
  UserCircle,
} from '@phosphor-icons/react';
import { usePreferences } from '../context/PreferencesContext';
import { VINYL_TRACKS } from '../data/media';
import { playSound } from '../utils/sound';
import { ThemePreference } from '../types';

interface DockItem {
  id: string;
  to: string;
  label: string;
  chord: string;
  match: (pathname: string) => boolean;
  icon: React.ReactNode;
}

const DOCK_ITEMS: DockItem[] = [
  {
    id: 'home',
    to: '/',
    label: '首页',
    chord: 'H',
    match: (p) => p === '/',
    icon: (
      <img
        src={`${import.meta.env.BASE_URL}avatar.jpg`}
        alt="MMX"
        className="w-6 h-6 rounded-full object-cover object-top grayscale contrast-125 border border-[var(--gray-5)]"
      />
    ),
  },
  {
    id: 'writing',
    to: '/writing',
    label: '博客 · 写作 · 随手记',
    chord: 'W',
    match: (p) => p.startsWith('/writing') || p.startsWith('/ai'),
    icon: <PenNib size={18} weight="regular" aria-hidden="true" />,
  },
  {
    id: 'media',
    to: '/media',
    label: '影像媒体',
    chord: 'P',
    match: (p) => p.startsWith('/media'),
    icon: <Aperture size={18} weight="regular" aria-hidden="true" />,
  },
  {
    id: 'projects',
    to: '/projects',
    label: '项目作品',
    chord: 'J',
    match: (p) => p.startsWith('/project'),
    icon: <Cube size={18} weight="regular" aria-hidden="true" />,
  },
  {
    id: 'lab',
    to: '/lab',
    label: '互动实验室',
    chord: 'L',
    match: (p) => p.startsWith('/lab'),
    icon: <Flask size={18} weight="regular" aria-hidden="true" />,
  },
  {
    id: 'radar',
    to: '/radar',
    label: 'AI 雷达与 Skill',
    chord: 'R',
    match: (p) => p.startsWith('/radar'),
    icon: <Broadcast size={18} weight="regular" aria-hidden="true" />,
  },
  {
    id: 'about',
    to: '/about',
    label: '关于我',
    chord: 'A',
    match: (p) => p.startsWith('/about'),
    icon: <UserCircle size={18} weight="regular" aria-hidden="true" />,
  },
];

interface MagneticDockSlotProps {
  mouseX: MotionValue<number>;
  label: string;
  chord?: string;
  shortcutLabel?: string;
  isActive?: boolean;
  isPressed?: boolean;
  showTooltip: boolean;
  onHoverChange: (hovered: boolean) => void;
  onClick: () => void;
  children: React.ReactNode;
}

const MagneticDockSlot: React.FC<MagneticDockSlotProps> = ({
  mouseX,
  label,
  chord,
  shortcutLabel,
  isActive = false,
  isPressed = false,
  showTooltip,
  onHoverChange,
  onClick,
  children,
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();

  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds || val === Infinity) return 200;
    return val - (bounds.left + bounds.width / 2);
  });

  const rawScale = useTransform(distance, [-95, 0, 95], [1, 1.22, 1]);
  const rawY = useTransform(distance, [-95, 0, 95], [0, -3.5, 0]);
  const scale = useSpring(rawScale, { stiffness: 420, damping: 26, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 420, damping: 26, mass: 0.4 });

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        onHoverChange(true);
        playSound('tick');
      }}
      onMouseLeave={() => onHoverChange(false)}
    >
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.94 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none hidden sm:flex items-center gap-1.5 absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg dock-glass text-[11px] font-medium text-[var(--gray-12)]"
          >
            <span>{label}</span>
            {chord && (
              <>
                <kbd className="keycap">G</kbd>
                <kbd className="keycap">{chord}</kbd>
              </>
            )}
            {shortcutLabel && <kbd className="keycap">{shortcutLabel}</kbd>}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        ref={ref}
        type="button"
        aria-label={label}
        aria-current={isActive ? 'page' : undefined}
        aria-expanded={isPressed || undefined}
        onClick={onClick}
        style={reduced ? undefined : { scale, y }}
        whileTap={reduced ? undefined : { scale: 0.94 }}
        className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--signal)] ${
          isPressed
            ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
            : isActive
            ? 'text-[var(--gray-12)]'
            : 'text-[var(--gray-8)] hover:text-[var(--gray-12)]'
        }`}
      >
        {/* Sliding active pill capsule behind current route */}
        {isActive && !isPressed && (
          <motion.span
            layoutId="dock-active-pill"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0.5 rounded-full bg-[var(--gray-3)] border border-[var(--gray-4)] z-0"
          />
        )}
        <span className="relative z-10 flex items-center justify-center">{children}</span>
        {isActive && (
          <motion.span
            layoutId="dock-active-indicator"
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-[var(--signal)] z-20"
          />
        )}
      </motion.button>
    </div>
  );
};

export const FloatingDock: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    theme,
    setTheme,
    soundEnabled,
    setSound,
    showGridRails,
    setShowGridRails,
    setCommandOpen,
    isAmbientPlaying,
    ambientTrackIdx,
    toggleAmbientPlay,
  } = usePreferences();

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [gPending, setGPending] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackTop, setShowBackTop] = useState(false);
  const prefsRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(Infinity);

  // Track real scroll progress for dynamic Dock Back-to-Top progress ring
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setShowBackTop(y > 360);
      setScrollProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    if (!prefsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) {
        setPrefsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPrefsOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [prefsOpen]);

  useEffect(() => {
    let timer: number | undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        playSound('pop');
        setPrefsOpen(false);
        setCommandOpen(true);
        return;
      }

      if (isEditable || e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (!gPending && key === 'g') {
        setGPending(true);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setGPending(false), 1200);
        return;
      }

      if (gPending) {
        setGPending(false);
        window.clearTimeout(timer);
        const targetItem = DOCK_ITEMS.find((item) => item.chord.toLowerCase() === key);
        if (targetItem) {
          e.preventDefault();
          playSound('click');
          navigate(targetItem.to);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
    };
  }, [gPending, navigate, setCommandOpen]);

  const themeOptions: { value: ThemePreference; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: '浅色', icon: <Sun size={14} weight="bold" aria-hidden="true" /> },
    { value: 'system', label: '系统', icon: <Desktop size={14} weight="bold" aria-hidden="true" /> },
    { value: 'dark', label: '深色', icon: <Moon size={14} weight="bold" aria-hidden="true" /> },
  ];

  return (
    <div
      ref={prefsRef}
      className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1rem)]"
    >
      <AnimatePresence>
        {gPending && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full dock-glass text-[11px] font-mono text-[var(--gray-10)] flex items-center gap-1.5"
          >
            <kbd className="keycap">G</kbd>
            <span>+ H / W / P / J / L / R / A</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preferences Popover */}
      <AnimatePresence>
        {prefsOpen && (
          <motion.div
            role="dialog"
            aria-label="偏好设置"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[calc(100%+12px)] right-0 w-[264px] max-w-[calc(100vw-1.5rem)] rounded-2xl dock-glass p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between pb-2 hairline-dashed-b">
              <span className="text-[12px] font-semibold tracking-tight text-[var(--gray-12)]">
                偏好设置
              </span>
              <span className="font-mono text-[10px] text-[var(--gray-7)]">PREFERENCES</span>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-[var(--gray-8)]">外观主题</div>
              <div
                role="radiogroup"
                aria-label="外观主题"
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--gray-3)] border border-[var(--gray-4)]"
              >
                {themeOptions.map((opt) => {
                  const active = theme === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        playSound('switch');
                        setTheme(opt.value);
                      }}
                      className={`relative flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--gray-12)] text-[var(--gray-1)] shadow-sm'
                          : 'text-[var(--gray-9)] hover:text-[var(--gray-12)]'
                      }`}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[var(--gray-8)]">交互音效</span>
              <div className="inline-flex gap-1 p-0.5 rounded-lg bg-[var(--gray-3)] border border-[var(--gray-4)]">
                <button
                  type="button"
                  onClick={() => {
                    setSound(true);
                    playSound('pop', true);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    soundEnabled
                      ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                      : 'text-[var(--gray-8)] hover:text-[var(--gray-12)]'
                  }`}
                >
                  <SpeakerHigh size={13} weight="bold" aria-hidden="true" />
                  <span>开</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSound(false)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    !soundEnabled
                      ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                      : 'text-[var(--gray-8)] hover:text-[var(--gray-12)]'
                  }`}
                >
                  <SpeakerSlash size={13} weight="bold" aria-hidden="true" />
                  <span>关</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[var(--gray-8)]">建筑标尺网格</span>
              <div className="inline-flex gap-1 p-0.5 rounded-lg bg-[var(--gray-3)] border border-[var(--gray-4)]">
                <button
                  type="button"
                  onClick={() => {
                    playSound('tick');
                    setShowGridRails(true);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    showGridRails
                      ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                      : 'text-[var(--gray-8)] hover:text-[var(--gray-12)]'
                  }`}
                >
                  <GridFour size={13} weight="bold" aria-hidden="true" />
                  <span>显</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound('tick');
                    setShowGridRails(false);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    !showGridRails
                      ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                      : 'text-[var(--gray-8)] hover:text-[var(--gray-12)]'
                  }`}
                >
                  <span>隐</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Floating Frosted-Glass Pill Dock with macOS Magnetic Spring Scaling */}
      <nav
        aria-label="主导航"
        onMouseMove={(e) => {
          if (window.matchMedia?.('(hover: hover)').matches) {
            mouseX.set(e.clientX);
          }
        }}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="dock-glass rounded-full px-1.5 sm:px-2.5 py-1.5 flex items-center gap-0.5 sm:gap-1"
      >
        {DOCK_ITEMS.map((item, idx) => {
          const isActive = item.match(location.pathname);
          return (
            <React.Fragment key={item.id}>
              <MagneticDockSlot
                mouseX={mouseX}
                label={item.label}
                chord={item.chord}
                isActive={isActive}
                showTooltip={hoveredId === item.id && !prefsOpen}
                onHoverChange={(h) => setHoveredId(h ? item.id : null)}
                onClick={() => {
                  playSound('click');
                  setPrefsOpen(false);
                  navigate(item.to);
                }}
              >
                {item.icon}
              </MagneticDockSlot>
              {idx === 0 && (
                <div
                  aria-hidden="true"
                  className="hidden sm:block w-px h-5 bg-[var(--gray-4)] mx-0.5"
                />
              )}
            </React.Fragment>
          );
        })}

        <div aria-hidden="true" className="w-px h-4 sm:h-5 bg-[var(--gray-4)] mx-0.5" />

        <MagneticDockSlot
          mouseX={mouseX}
          label="搜索与命令"
          shortcutLabel="⌘K"
          showTooltip={hoveredId === 'cmd' && !prefsOpen}
          onHoverChange={(h) => setHoveredId(h ? 'cmd' : null)}
          onClick={() => {
            playSound('pop');
            setPrefsOpen(false);
            setCommandOpen(true);
          }}
        >
          <Command size={18} weight="regular" aria-hidden="true" />
        </MagneticDockSlot>

        <MagneticDockSlot
          mouseX={mouseX}
          label="偏好设置"
          isPressed={prefsOpen}
          showTooltip={hoveredId === 'prefs' && !prefsOpen}
          onHoverChange={(h) => setHoveredId(h ? 'prefs' : null)}
          onClick={() => {
            playSound('switch');
            setPrefsOpen((o) => !o);
          }}
        >
          <SlidersHorizontal size={18} weight="regular" aria-hidden="true" />
        </MagneticDockSlot>

        {/* Live Persistent Ambient Audio Equalizer Pill (appears whenever vinyl ambience is playing) */}
        <AnimatePresence>
          {isAmbientPlaying && (
            <motion.div
              initial={{ opacity: 0, width: 0, scale: 0.7 }}
              animate={{ opacity: 1, width: 'auto', scale: 1 }}
              exit={{ opacity: 0, width: 0, scale: 0.7 }}
              transition={{ duration: 0.2 }}
              className="flex items-center overflow-visible"
            >
              <div aria-hidden="true" className="w-px h-4 sm:h-5 bg-[var(--gray-4)] mx-0.5" />
              <MagneticDockSlot
                mouseX={mouseX}
                label={`正在播放 · ${VINYL_TRACKS[ambientTrackIdx]?.title ?? 'Lo-Fi'}（点击暂停）`}
                showTooltip={hoveredId === 'ambient' && !prefsOpen}
                onHoverChange={(h) => setHoveredId(h ? 'ambient' : null)}
                onClick={() => toggleAmbientPlay()}
              >
                <span className="inline-flex items-end gap-[2px] h-3.5" aria-hidden="true">
                  <span className="w-[2.5px] rounded-full bg-[var(--signal)] animate-[eqBar_0.9s_ease-in-out_infinite]" />
                  <span className="w-[2.5px] rounded-full bg-[var(--signal)] animate-[eqBar_0.65s_ease-in-out_0.15s_infinite]" />
                  <span className="w-[2.5px] rounded-full bg-[var(--signal)] animate-[eqBar_0.8s_ease-in-out_0.3s_infinite]" />
                </span>
              </MagneticDockSlot>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Scroll-to-Top Progress Ring (appears cleanly after scrolling > 360px) */}
        <AnimatePresence>
          {showBackTop && (
            <motion.div
              initial={{ opacity: 0, width: 0, scale: 0.7 }}
              animate={{ opacity: 1, width: 'auto', scale: 1 }}
              exit={{ opacity: 0, width: 0, scale: 0.7 }}
              transition={{ duration: 0.2 }}
              className="flex items-center overflow-visible"
            >
              <div aria-hidden="true" className="w-px h-4 sm:h-5 bg-[var(--gray-4)] mx-0.5" />
              <MagneticDockSlot
                mouseX={mouseX}
                label={`回到顶部 · ${Math.round(scrollProgress * 100)}%`}
                showTooltip={hoveredId === 'top' && !prefsOpen}
                onHoverChange={(h) => setHoveredId(h ? 'top' : null)}
                onClick={() => {
                  playSound('pop');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className="relative flex items-center justify-center w-7 h-7">
                  <svg viewBox="0 0 28 28" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="14"
                      cy="14"
                      r="11.5"
                      fill="none"
                      stroke="var(--gray-4)"
                      strokeWidth="1.6"
                    />
                    <circle
                      cx="14"
                      cy="14"
                      r="11.5"
                      fill="none"
                      stroke="var(--signal)"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 11.5}
                      strokeDashoffset={2 * Math.PI * 11.5 * (1 - scrollProgress)}
                    />
                  </svg>
                  <ArrowUp size={13} weight="bold" aria-hidden="true" />
                </span>
              </MagneticDockSlot>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </div>
  );
};
