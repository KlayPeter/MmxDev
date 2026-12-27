import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Aperture,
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
    label: '写作 & 随手记',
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
    label: '实验室',
    chord: 'L',
    match: (p) => p.startsWith('/lab'),
    icon: <Flask size={18} weight="regular" aria-hidden="true" />,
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
  } = usePreferences();

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [gPending, setGPending] = useState(false);
  const prefsRef = useRef<HTMLDivElement>(null);

  // Close preferences popover on outside click or Esc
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

  // Global keyboard shortcuts: Cmd/Ctrl+K and G -> H/W/P/J/L/A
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
    <div ref={prefsRef} className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
      {/* Subtle G-chord indicator pill */}
      <AnimatePresence>
        {gPending && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full dock-glass text-[11px] font-mono text-[var(--gray-10)] flex items-center gap-1.5"
          >
            <kbd className="keycap">G</kbd>
            <span>+ H / W / P / J / L / A</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preferences Popover directly above right side of dock (cali.so signature) */}
      <AnimatePresence>
        {prefsOpen && (
          <motion.div
            role="dialog"
            aria-label="偏好设置"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[calc(100%+12px)] right-0 w-[268px] rounded-2xl dock-glass p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between pb-2 hairline-dashed-b">
              <span className="text-[12px] font-semibold tracking-tight text-[var(--gray-12)]">
                偏好设置
              </span>
              <span className="font-mono text-[10px] text-[var(--gray-7)]">PREFERENCES</span>
            </div>

            {/* Appearance 3-State Segmented Control */}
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

            {/* Sound Toggle */}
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

            {/* Architectural Grid Rails Toggle */}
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

      {/* Main Floating Frosted-Glass Pill Dock */}
      <nav
        aria-label="主导航"
        className="dock-glass rounded-full px-2 py-1.5 flex items-center gap-0.5 sm:gap-1"
      >
        {DOCK_ITEMS.map((item, idx) => {
          const isActive = item.match(location.pathname);
          const isHovered = hoveredId === item.id;
          return (
            <React.Fragment key={item.id}>
              <div
                className="relative"
                onMouseEnter={() => {
                  setHoveredId(item.id);
                  playSound('tick');
                }}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* Hover Tooltip with Keycap Shortcut */}
                <AnimatePresence>
                  {isHovered && !prefsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.94 }}
                      transition={{ duration: 0.14 }}
                      className="pointer-events-none hidden sm:flex items-center gap-1.5 absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg dock-glass text-[11px] font-medium text-[var(--gray-12)]"
                    >
                      <span>{item.label}</span>
                      <kbd className="keycap">G</kbd>
                      <kbd className="keycap">{item.chord}</kbd>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    playSound('click');
                    setPrefsOpen(false);
                    navigate(item.to);
                  }}
                  className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--signal)] ${
                    isActive
                      ? 'text-[var(--gray-12)] bg-[var(--gray-3)]'
                      : 'text-[var(--gray-8)] hover:text-[var(--gray-12)] hover:bg-[var(--gray-2)]'
                  }`}
                >
                  {item.icon}
                  {isActive && (
                    <motion.span
                      layoutId="dock-active-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-[var(--signal)]"
                    />
                  )}
                </button>
              </div>
              {idx === 0 && (
                <div
                  aria-hidden="true"
                  className="w-px h-5 bg-[var(--gray-4)] mx-0.5 sm:mx-1"
                />
              )}
            </React.Fragment>
          );
        })}

        {/* Divider before utility controls */}
        <div aria-hidden="true" className="w-px h-5 bg-[var(--gray-4)] mx-0.5 sm:mx-1" />

        {/* Command Palette Button */}
        <div
          className="relative"
          onMouseEnter={() => {
            setHoveredId('cmd');
            playSound('tick');
          }}
          onMouseLeave={() => setHoveredId(null)}
        >
          <AnimatePresence>
            {hoveredId === 'cmd' && !prefsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.94 }}
                transition={{ duration: 0.14 }}
                className="pointer-events-none hidden sm:flex items-center gap-1.5 absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg dock-glass text-[11px] font-medium text-[var(--gray-12)]"
              >
                <span>搜索与命令</span>
                <kbd className="keycap">⌘K</kbd>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            type="button"
            aria-label="打开命令面板"
            onClick={() => {
              playSound('pop');
              setPrefsOpen(false);
              setCommandOpen(true);
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--gray-8)] hover:text-[var(--gray-12)] hover:bg-[var(--gray-2)] transition-colors cursor-pointer"
          >
            <Command size={18} weight="regular" aria-hidden="true" />
          </button>
        </div>

        {/* Preferences Popover Trigger */}
        <div
          className="relative"
          onMouseEnter={() => {
            setHoveredId('prefs');
            playSound('tick');
          }}
          onMouseLeave={() => setHoveredId(null)}
        >
          <AnimatePresence>
            {hoveredId === 'prefs' && !prefsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.94 }}
                transition={{ duration: 0.14 }}
                className="pointer-events-none hidden sm:flex items-center gap-1.5 absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg dock-glass text-[11px] font-medium text-[var(--gray-12)]"
              >
                <span>偏好设置</span>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            type="button"
            aria-label="打开偏好设置"
            aria-expanded={prefsOpen}
            onClick={() => {
              playSound('switch');
              setPrefsOpen((o) => !o);
            }}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              prefsOpen
                ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                : 'text-[var(--gray-8)] hover:text-[var(--gray-12)] hover:bg-[var(--gray-2)]'
            }`}
          >
            <SlidersHorizontal size={18} weight="regular" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </div>
  );
};
