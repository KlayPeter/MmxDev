import React from 'react';
import { Disc, MusicNotes, Pause, Play } from '@phosphor-icons/react';
import { VINYL_TRACKS } from '../data/media';
import { usePreferences } from '../context/PreferencesContext';
import { useToast } from '../context/ToastContext';

const SleeveArtwork: React.FC<{ idx: number; accent: string; ink: string }> = ({
  idx,
  accent,
  ink,
}) => {
  if (idx === 0) {
    return (
      <svg aria-hidden="true" viewBox="0 0 96 96" className="absolute inset-0 w-full h-full opacity-35">
        <circle cx="72" cy="24" r="34" fill="none" stroke={accent} strokeWidth="1.4" />
        <circle cx="72" cy="24" r="22" fill="none" stroke={ink} strokeWidth="0.9" strokeDasharray="2 3" />
        <circle cx="72" cy="24" r="9" fill={accent} opacity="0.7" />
      </svg>
    );
  }
  if (idx === 1) {
    return (
      <svg aria-hidden="true" viewBox="0 0 96 96" className="absolute inset-0 w-full h-full opacity-35">
        {[18, 30, 42, 54].map((y) => (
          <path
            key={y}
            d={`M -4 ${y} Q 24 ${y - 10} 48 ${y} T 100 ${y}`}
            fill="none"
            stroke={y === 30 ? accent : ink}
            strokeWidth="1.3"
          />
        ))}
      </svg>
    );
  }
  if (idx === 2) {
    return (
      <svg aria-hidden="true" viewBox="0 0 96 96" className="absolute inset-0 w-full h-full opacity-35">
        <polygon points="56,10 88,58 24,58" fill="none" stroke={accent} strokeWidth="1.4" />
        <polygon points="56,22 76,52 36,52" fill={accent} opacity="0.45" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 96 96" className="absolute inset-0 w-full h-full opacity-35">
      <line x1="12" y1="22" x2="84" y2="22" stroke={ink} strokeWidth="1" />
      <line x1="12" y1="32" x2="66" y2="32" stroke={accent} strokeWidth="2.5" />
      <line x1="12" y1="42" x2="78" y2="42" stroke={ink} strokeWidth="0.8" strokeDasharray="3 3" />
    </svg>
  );
};

/**
 * Interactive overlapping vinyl record sleeve shelf with real playable Web Audio ambient Lo-Fi chords.
 */
export const NowSpinningShelf: React.FC = () => {
  const {
    ambientTrackIdx: activeIdx,
    isAmbientPlaying: isPlaying,
    selectAmbientTrack,
    toggleAmbientPlay,
  } = usePreferences();
  const { showToast } = useToast();
  const current = VINYL_TRACKS[activeIdx] ?? VINYL_TRACKS[0];

  const handleSelectTrack = (idx: number) => {
    selectAmbientTrack(idx);
    if (isPlaying) {
      const nextTrack = VINYL_TRACKS[idx];
      if (nextTrack) {
        showToast({ text: `切换氛围唱片：${nextTrack.title}`, tone: 'signal' });
      }
    }
  };

  const handleTogglePlay = () => {
    const willPlay = !isPlaying;
    toggleAmbientPlay(activeIdx);
    if (willPlay) {
      showToast({
        text: `正在播放《${current.title}》氛围和弦，切换页面不会中断（可在底部 Dock 随时暂停）`,
        tone: 'signal',
        durationMs: 3600,
      });
    } else {
      showToast({ text: '已暂停氛围背景音', durationMs: 2000 });
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Overlapping Vinyl Sleeves */}
        <div className="flex items-center justify-center py-2 pl-2 pr-7 shrink-0">
          {VINYL_TRACKS.map((track, idx) => {
            const isActive = idx === activeIdx;
            const [bg, accent, ink] = track.palette;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => handleSelectTrack(idx)}
                aria-label={`选择唱片 ${track.title}`}
                aria-pressed={isActive}
                style={{
                  marginLeft: idx === 0 ? 0 : '-24px',
                  zIndex: isActive ? 20 : 10 - Math.abs(idx - activeIdx),
                }}
                className={`relative group transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--signal)] rounded-lg ${
                  isActive
                    ? 'scale-105 -translate-y-1.5 mr-7'
                    : 'scale-95 opacity-75 hover:opacity-100 hover:-translate-y-1'
                }`}
              >
                {/* Peeking Vinyl Disc with realistic concentric groove sheen */}
                <span
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'repeating-radial-gradient(circle, #18181b 0px, #18181b 2px, #27272a 2.5px, #141417 4px)',
                  }}
                  className={`absolute top-1/2 -translate-y-1/2 -right-7 w-22 h-22 rounded-full border border-neutral-700 shadow-lg flex items-center justify-center transition-all duration-500 ${
                    isActive
                      ? `translate-x-0 opacity-100 ${
                          isPlaying
                            ? 'animate-[spin_4.5s_linear_infinite]'
                            : 'animate-[spin_14s_linear_infinite]'
                        }`
                      : '-translate-x-6 opacity-0'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full border-2 border-neutral-900 flex items-center justify-center shadow-inner"
                    style={{ backgroundColor: accent }}
                  >
                    <span className="w-2 h-2 rounded-full bg-neutral-950" />
                  </span>
                </span>

                {/* Sleeve Cover (Clean non-truncated art title) */}
                <div
                  className="relative z-10 w-[104px] h-[104px] rounded-lg border border-black/25 shadow-md overflow-hidden p-2.5 flex flex-col justify-between text-left"
                  style={{ backgroundColor: bg, color: ink }}
                >
                  <SleeveArtwork idx={idx} accent={accent} ink={ink} />
                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="font-mono text-[9px] opacity-80">{track.year}</span>
                  </div>
                  <div className="relative z-10">
                    <div className="text-[11px] font-semibold leading-snug">
                      {track.title}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Track Details + Live Ambient Synth Play/Pause */}
        <div className="flex-1 min-w-0 text-center sm:text-left space-y-2.5">
          <div className="flex items-center justify-center sm:justify-between gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[var(--gray-4)] bg-[var(--gray-1)] text-[11px] font-mono text-[var(--gray-8)]">
              <Disc
                size={12}
                className={`text-[var(--signal)] ${
                  isPlaying ? 'animate-[spin_3s_linear_infinite]' : ''
                }`}
                aria-hidden="true"
              />
              <span>{current.mood}</span>
              <span className="text-[var(--gray-5)]">·</span>
              <span>{isPlaying ? 'AMBIENT ON' : 'WEB AUDIO LO-FI'}</span>
            </div>

            <button
              type="button"
              onClick={handleTogglePlay}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-medium transition-colors cursor-pointer ${
                isPlaying
                  ? 'bg-[var(--signal)] text-white shadow-xs'
                  : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-12)] hover:border-[var(--signal)]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause size={12} weight="fill" aria-hidden="true" />
                  <span>暂停氛围音</span>
                </>
              ) : (
                <>
                  <Play size={12} weight="fill" aria-hidden="true" />
                  <span>试听氛围和弦</span>
                </>
              )}
            </button>
          </div>

          <h3 className="text-[16px] font-semibold tracking-tight text-[var(--gray-12)]">
            {current.title}
          </h3>
          <p className="text-[12px] font-mono text-[var(--gray-8)] flex items-center justify-center sm:justify-start gap-1.5 flex-wrap">
            <MusicNotes size={13} aria-hidden="true" />
            <span>{current.artist}</span>
            <span className="text-[var(--gray-5)]">·</span>
            <span>{current.album}</span>
          </p>
          <p className="text-[13px] leading-relaxed text-[var(--gray-9)]">{current.note}</p>
        </div>
      </div>
    </div>
  );
};
