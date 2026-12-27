import React, { useState } from 'react';
import { Disc, MusicNotes } from '@phosphor-icons/react';
import { VINYL_TRACKS } from '../data/media';
import { playSound } from '../utils/sound';

/**
 * Interactive overlapping vinyl record sleeve shelf inspired by cali.so's "循环播放中" section.
 */
export const NowSpinningShelf: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = VINYL_TRACKS[activeIdx];

  return (
    <div className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Overlapping Vinyl Sleeves */}
        <div className="flex items-center justify-center py-2 pl-2 pr-6 shrink-0">
          {VINYL_TRACKS.map((track, idx) => {
            const isActive = idx === activeIdx;
            const [bg, accent, ink] = track.palette;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => {
                  playSound('click');
                  setActiveIdx(idx);
                }}
                aria-label={`选择唱片 ${track.title}`}
                aria-pressed={isActive}
                style={{
                  marginLeft: idx === 0 ? 0 : '-26px',
                  zIndex: isActive ? 20 : 10 - Math.abs(idx - activeIdx),
                }}
                className={`relative group transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--signal)] rounded-lg ${
                  isActive
                    ? 'scale-105 -translate-y-1.5 mr-6'
                    : 'scale-95 opacity-75 hover:opacity-100 hover:-translate-y-1'
                }`}
              >
                {/* Peeking Spinning Vinyl Disc behind active sleeve */}
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 -translate-y-1/2 -right-6 w-20 h-20 rounded-full border border-neutral-700 bg-neutral-900 flex items-center justify-center transition-all duration-500 ${
                    isActive
                      ? 'translate-x-0 opacity-100 animate-[spin_9s_linear_infinite]'
                      : '-translate-x-6 opacity-0'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full border-2 border-neutral-800 flex items-center justify-center"
                    style={{ backgroundColor: accent }}
                  >
                    <span className="w-2 h-2 rounded-full bg-neutral-950" />
                  </span>
                </span>

                {/* Sleeve Cover */}
                <div
                  className="relative z-10 w-24 h-24 rounded-lg border border-black/20 shadow-md overflow-hidden p-2.5 flex flex-col justify-between text-left"
                  style={{ backgroundColor: bg, color: ink }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="font-mono text-[9px] opacity-75">{track.year}</span>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold leading-tight line-clamp-2">
                      {track.title}
                    </div>
                    <div className="text-[9px] opacity-70 truncate mt-0.5">{track.album}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Track Details */}
        <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-[var(--gray-4)] bg-[var(--gray-1)] text-[11px] font-mono text-[var(--gray-8)]">
            <Disc size={12} className="text-[var(--signal)] animate-[spin_6s_linear_infinite]" aria-hidden="true" />
            <span>{current.mood}</span>
            <span className="text-[var(--gray-5)]">·</span>
            <span>MOCK PLAYLIST</span>
          </div>
          <h3 className="text-[16px] font-semibold tracking-tight text-[var(--gray-12)] truncate">
            {current.title}
          </h3>
          <p className="text-[12px] font-mono text-[var(--gray-8)] flex items-center justify-center sm:justify-start gap-1.5">
            <MusicNotes size={13} aria-hidden="true" />
            <span>
              {current.artist} · {current.album}
            </span>
          </p>
          <p className="text-[13px] leading-relaxed text-[var(--gray-9)]">{current.note}</p>
        </div>
      </div>
    </div>
  );
};
