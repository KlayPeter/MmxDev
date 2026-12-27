import React from 'react';
import { Article } from '../types';

/**
 * Crisp 1-bit / halftone architectural square thumbnails inspired by cali.so's writing list.
 */
export const ArticleThumbnail: React.FC<{
  variant?: Article['thumbVariant'];
  className?: string;
}> = ({ variant = 'dots', className = 'w-9 h-9' }) => {
  return (
    <div
      aria-hidden="true"
      className={`${className} rounded-md border border-[var(--gray-4)] bg-[var(--gray-2)] overflow-hidden shrink-0 flex items-center justify-center text-[var(--gray-11)]`}
    >
      {variant === 'dots' && (
        <svg viewBox="0 0 36 36" className="w-full h-full">
          {[6, 12, 18, 24, 30].map((y) =>
            [6, 12, 18, 24, 30].map((x) => {
              const d = Math.hypot(x - 18, y - 18);
              const r = Math.max(0.7, 2.6 - d * 0.11);
              return (
                <circle
                  key={`${x}-${y}`}
                  cx={x}
                  cy={y}
                  r={r}
                  fill={d < 7 ? 'var(--signal)' : 'currentColor'}
                  opacity={d < 16 ? 0.9 : 0.35}
                />
              );
            })
          )}
        </svg>
      )}
      {variant === 'grid' && (
        <svg viewBox="0 0 36 36" className="w-full h-full" fill="none">
          <path d="M9 0V36M18 0V36M27 0V36M0 9H36M0 18H36M0 27H36" stroke="currentColor" strokeWidth="0.7" opacity="0.25" />
          <rect x="9" y="9" width="9" height="9" fill="currentColor" opacity="0.85" />
          <rect x="18" y="18" width="9" height="9" fill="var(--signal)" opacity="0.9" />
          <rect x="18" y="9" width="9" height="9" fill="currentColor" opacity="0.2" />
        </svg>
      )}
      {variant === 'waves' && (
        <svg viewBox="0 0 36 36" className="w-full h-full" fill="none">
          {[8, 14, 20, 26].map((y, idx) => (
            <path
              key={y}
              d={`M 2 ${y} Q 10 ${y - 4} 18 ${y} T 34 ${y}`}
              stroke={idx === 1 ? 'var(--signal)' : 'currentColor'}
              strokeWidth="1.4"
              strokeDasharray={idx % 2 === 1 ? '2 2' : undefined}
              opacity="0.85"
            />
          ))}
        </svg>
      )}
      {variant === 'blocks' && (
        <svg viewBox="0 0 36 36" className="w-full h-full" fill="none">
          <rect x="5" y="6" width="12" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
          <rect x="20" y="6" width="11" height="16" rx="1.5" fill="var(--signal)" opacity="0.85" />
          <rect x="5" y="19" width="12" height="11" rx="1.5" fill="currentColor" opacity="0.75" />
          <rect x="20" y="25" width="11" height="5" rx="1" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      )}
      {variant === 'rings' && (
        <svg viewBox="0 0 36 36" className="w-full h-full" fill="none">
          <circle cx="18" cy="18" r="13" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2" opacity="0.5" />
          <circle cx="18" cy="18" r="8.5" stroke="currentColor" strokeWidth="1.2" opacity="0.8" />
          <circle cx="18" cy="18" r="3.5" fill="var(--signal)" />
        </svg>
      )}
      {variant === 'prism' && (
        <svg viewBox="0 0 36 36" className="w-full h-full" fill="none">
          <polygon points="18,5 30,27 6,27" stroke="currentColor" strokeWidth="1.3" opacity="0.85" />
          <polygon points="18,12 24,24 12,24" fill="var(--signal)" opacity="0.85" />
        </svg>
      )}
    </div>
  );
};
