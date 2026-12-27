import React from 'react';

interface PageBannerProps {
  title: string;
  subtitle: string;
  badge?: string;
  blueprint?: boolean;
  rightSlot?: React.ReactNode;
}

export const PageBanner: React.FC<PageBannerProps> = ({
  title,
  subtitle,
  badge,
  blueprint = false,
  rightSlot,
}) => {
  return (
    <header className="relative pt-10 pb-8 mb-8 hairline-dashed-b overflow-hidden">
      {/* Optional faint geometric compass blueprint watermark (inspired by cali.so /projects) */}
      {blueprint && (
        <svg
          aria-hidden="true"
          viewBox="0 0 280 180"
          className="pointer-events-none absolute -right-4 -top-2 w-64 h-44 text-[var(--gray-5)] opacity-55"
          fill="none"
        >
          <circle cx="170" cy="90" r="68" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 4" />
          <circle cx="170" cy="90" r="44" stroke="currentColor" strokeWidth="0.7" />
          <circle cx="170" cy="90" r="14" stroke="var(--signal)" strokeWidth="0.9" opacity="0.6" />
          <line x1="85" y1="90" x2="255" y2="90" stroke="currentColor" strokeWidth="0.6" />
          <line x1="170" y1="10" x2="170" y2="170" stroke="currentColor" strokeWidth="0.6" />
          <line x1="112" y1="32" x2="228" y2="148" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 3" />
          <rect x="126" y="46" width="88" height="88" stroke="currentColor" strokeWidth="0.65" />
          <text x="220" y="34" fill="currentColor" fontSize="8" fontFamily="monospace">
            SCALE 1:1
          </text>
        </svg>
      )}

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2.5 max-w-xl">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-[var(--gray-12)] flex items-center gap-2">
              <span className="font-mono text-[var(--signal)] font-normal select-none">//</span>
              <span>{title}</span>
              {/* 2x2 pixel signature square */}
              <span
                aria-hidden="true"
                className="inline-grid grid-cols-2 gap-[2px] w-2.5 h-2.5 ml-1"
              >
                <span className="bg-[var(--signal)] rounded-[1px]" />
                <span className="bg-[var(--gray-4)] rounded-[1px]" />
                <span className="bg-[var(--gray-4)] rounded-[1px]" />
                <span className="bg-[var(--gray-10)] rounded-[1px]" />
              </span>
            </h1>
            {badge && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono-tabular border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)]">
                {badge}
              </span>
            )}
          </div>
          <p className="text-[14px] leading-relaxed text-[var(--gray-8)]">
            {subtitle}
          </p>
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </header>
  );
};
