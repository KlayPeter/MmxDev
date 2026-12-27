import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from '@phosphor-icons/react';
import { playSound } from '../utils/sound';

interface SectionHeaderProps {
  index: string;
  title: string;
  subtitle?: string;
  actionTo?: string;
  actionLabel?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  index,
  title,
  subtitle,
  actionTo,
  actionLabel,
}) => {
  return (
    <div className="flex items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="inline-flex items-center border border-[var(--gray-4)] bg-[var(--gray-2)] rounded-[4px] overflow-hidden shrink-0">
          <span className="px-1.5 py-0.5 font-mono-tabular text-[11px] font-medium text-[var(--gray-9)]">
            {index}
          </span>
          <span
            aria-hidden="true"
            className="w-4 h-5 border-l border-[var(--gray-4)] section-tag-hatch"
          />
        </div>
        <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--gray-12)] truncate">
          {title}
        </h2>
        {subtitle && (
          <span className="hidden sm:inline text-[12px] text-[var(--gray-7)] truncate">
            · {subtitle}
          </span>
        )}
      </div>

      {actionTo && actionLabel && (
        <Link
          to={actionTo}
          onClick={() => playSound('tick')}
          className="group inline-flex items-center gap-1 text-[12px] font-medium text-[var(--gray-8)] hover:text-[var(--signal)] transition-colors shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight
            size={13}
            className="transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  );
};
