import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Command } from '@phosphor-icons/react';
import { usePreferences } from '../context/PreferencesContext';
import { PROFILE_META } from '../data/experience';
import { playSound } from '../utils/sound';

const RulerArc: React.FC<{ position: 'top' | 'bottom' }> = ({ position }) => {
  const ticks = Array.from({ length: 41 }, (_, i) => i);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden flex justify-center ${
        position === 'top' ? 'pt-3 pb-1' : 'pt-1 pb-3'
      }`}
    >
      <svg
        viewBox="0 0 780 34"
        className="w-full max-w-[780px] h-7 text-[var(--rail-dash)]"
        fill="none"
      >
        <path
          d={
            position === 'top'
              ? 'M 10 30 Q 390 2 770 30'
              : 'M 10 4 Q 390 32 770 4'
          }
          stroke="currentColor"
          strokeWidth="0.75"
          strokeDasharray="3 5"
          opacity="0.65"
        />
        {ticks.map((i) => {
          const t = i / (ticks.length - 1);
          const x = 20 + t * 740;
          const curveY =
            position === 'top'
              ? 28 - Math.sin(t * Math.PI) * 18
              : 6 + Math.sin(t * Math.PI) * 18;
          const isMajor = i % 5 === 0;
          const len = isMajor ? 7 : 3.5;
          const y2 = position === 'top' ? curveY + len : curveY - len;
          return (
            <line
              key={i}
              x1={x}
              y1={curveY}
              x2={x}
              y2={y2}
              stroke="currentColor"
              strokeWidth={isMajor ? '1' : '0.65'}
              opacity={isMajor ? '0.85' : '0.45'}
            />
          );
        })}
      </svg>
    </div>
  );
};

export const CrosshairDivider: React.FC<{ className?: string; fullBleed?: boolean }> = ({
  className = '',
  fullBleed = true,
}) => (
  <div
    aria-hidden="true"
    className={`relative w-full h-px ${
      fullBleed ? 'full-bleed-dashed' : 'hairline-dashed-t'
    } ${className}`}
  >
    {/* Crosshairs align precisely with the outer architectural column rails */}
    <span className="hidden sm:inline-block absolute -left-[32.5px] -top-[6.5px] text-[10px] font-mono leading-none text-[var(--gray-6)] select-none bg-[var(--gray-1)] px-[1px]">
      +
    </span>
    <span className="hidden sm:inline-block absolute -right-[32.5px] -top-[6.5px] text-[10px] font-mono leading-none text-[var(--gray-6)] select-none bg-[var(--gray-1)] px-[1px]">
      +
    </span>
    <span className="sm:hidden absolute -left-[4.5px] -top-[6.5px] text-[10px] font-mono leading-none text-[var(--gray-6)] select-none">
      +
    </span>
    <span className="sm:hidden absolute -right-[4.5px] -top-[6.5px] text-[10px] font-mono leading-none text-[var(--gray-6)] select-none">
      +
    </span>
  </div>
);

const LiveClock: React.FC = () => {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('zh-CN', {
        timeZone: 'Asia/Shanghai',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      setTimeStr(formatter.format(now));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <span className="font-mono-tabular">{timeStr || '00:00:00'} UTC+8</span>;
};

export const ArchitecturalFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showGridRails, setCommandOpen } = usePreferences();

  return (
    <div className="relative min-h-dvh flex flex-col bg-[var(--gray-1)] text-[var(--gray-12)] overflow-x-clip">
      {/* Subtle Paper Grain Texture Overlay */}
      <div aria-hidden="true" className="paper-grain" />

      {/* Subtle Top Protractor Arc */}
      {showGridRails && <RulerArc position="top" />}

      {/* Main Centered Architectural Column */}
      <div className="relative flex-1 w-full max-w-[820px] mx-auto px-4 sm:px-6">
        {/* Left & Right Vertical Dashed Column Rails */}
        {showGridRails && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block fixed top-0 bottom-0 left-[max(1rem,calc(50%-410px+1.5rem))] hairline-dashed-l z-0"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block fixed top-0 bottom-0 right-[max(1rem,calc(50%-410px+1.5rem))] hairline-dashed-r z-0"
            />
          </>
        )}

        <div className="relative z-10 sm:px-7">
          {children}

          {/* Architectural 3-Column Footer */}
          <footer className="mt-20 pb-28 sm:pb-32">
            <CrosshairDivider className="mb-10" />

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 text-[13px] text-[var(--gray-8)]">
              {/* Left: Identity + Braille + Live Clock + Coordinates */}
              <div className="sm:col-span-5 space-y-2.5">
                <div className="flex items-center gap-2 text-[var(--gray-12)] font-medium tracking-tight">
                  <span>© 2026 {PROFILE_META.handle}</span>
                  <span
                    aria-hidden="true"
                    className="inline-grid grid-cols-2 gap-[2px] w-2.5 h-2.5"
                  >
                    <span className="bg-[var(--signal)] rounded-[1px]" />
                    <span className="bg-[var(--gray-4)] rounded-[1px]" />
                    <span className="bg-[var(--gray-4)] rounded-[1px]" />
                    <span className="bg-[var(--gray-11)] rounded-[1px]" />
                  </span>
                </div>
                <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--gray-6)]" aria-hidden="true">
                  ⠍⠍⠭ · ⠙⠑⠧ · ⠃⠥⠊⠇⠞ ⠺⠊⠞⠓ ⠉⠗⠁⠋⠞
                </p>
                <div className="pt-1 space-y-1 text-[12px] text-[var(--gray-8)]">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <LiveClock />
                  </div>
                  <div className="font-mono-tabular text-[11px] text-[var(--gray-7)]">
                    {PROFILE_META.coordinates} · {PROFILE_META.location}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSound('pop');
                    setCommandOpen(true);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--gray-4)] bg-[var(--gray-2)] hover:border-[var(--gray-6)] text-[11px] text-[var(--gray-10)] transition-colors cursor-pointer"
                >
                  <Command size={12} weight="bold" aria-hidden="true" />
                  <span>快捷命令面板</span>
                  <kbd className="keycap ml-1">⌘K</kbd>
                </button>
              </div>

              {/* Middle: Tree-Branch Contact Links */}
              <div className="sm:col-span-4">
                <h3 className="font-mono text-[11px] uppercase tracking-widest text-[var(--gray-7)] mb-3">
                  联系 / Links
                </h3>
                <ul className="space-y-1.5 font-mono text-[12px]">
                  <li>
                    <a
                      href={PROFILE_META.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--gray-10)] hover:text-[var(--signal)] transition-colors"
                    >
                      <span className="text-[var(--gray-5)] select-none">├─</span>
                      <span>GitHub @{PROFILE_META.githubHandle}</span>
                      <ArrowUpRight size={11} aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={`mailto:${PROFILE_META.email}`}
                      className="inline-flex items-center gap-1 text-[var(--gray-10)] hover:text-[var(--signal)] transition-colors"
                    >
                      <span className="text-[var(--gray-5)] select-none">├─</span>
                      <span>{PROFILE_META.email}</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://klaypeter.github.io/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--gray-10)] hover:text-[var(--signal)] transition-colors"
                    >
                      <span className="text-[var(--gray-5)] select-none">├─</span>
                      <span>旧主博客 (Hexo)</span>
                      <ArrowUpRight size={11} aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://klaypeter.github.io/learning-share/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--gray-10)] hover:text-[var(--signal)] transition-colors"
                    >
                      <span className="text-[var(--gray-5)] select-none">└─</span>
                      <span>学习知识库 (VuePress)</span>
                      <ArrowUpRight size={11} aria-hidden="true" />
                    </a>
                  </li>
                </ul>
              </div>

              {/* Right: Tree-Branch Site Index */}
              <div className="sm:col-span-3">
                <h3 className="font-mono text-[11px] uppercase tracking-widest text-[var(--gray-7)] mb-3">
                  索引 / Index
                </h3>
                <ul className="space-y-1.5 font-mono text-[12px]">
                  {[
                    { to: '/', label: '首页 Home', branch: '├─' },
                    { to: '/writing', label: '写作与随手记', branch: '├─' },
                    { to: '/media', label: '影像与媒体', branch: '├─' },
                    { to: '/projects', label: '项目作品集', branch: '├─' },
                    { to: '/lab', label: '新奇实验室', branch: '├─' },
                    { to: '/about', label: '关于与简历', branch: '└─' },
                  ].map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={() => playSound('tick')}
                        className="inline-flex items-center gap-1.5 text-[var(--gray-10)] hover:text-[var(--signal)] transition-colors"
                      >
                        <span className="text-[var(--gray-5)] select-none">{item.branch}</span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Subtle Bottom Protractor Arc */}
      {showGridRails && <RulerArc position="bottom" />}
    </div>
  );
};
