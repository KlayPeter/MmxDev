import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { playSound, SoundKind } from '../utils/sound';

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface SegmentedTabsProps<T extends string> {
  items: readonly SegmentedTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  variant?: 'bar' | 'pills';
  sound?: SoundKind;
  className?: string;
}

/**
 * Shared spring-sliding capsule tab/pill bar powered by `motion` `layoutId`.
 * Respects `prefers-reduced-motion` and preserves accessible `role="tablist"` semantics.
 */
export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  layoutId,
  ariaLabel,
  variant = 'bar',
  sound = 'switch',
  className = '',
}: SegmentedTabsProps<T>) {
  const reduced = useReducedMotion();

  if (variant === 'pills') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={`flex flex-wrap items-center gap-1.5 ${className}`}
      >
        {items.map((item) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (!active) playSound(sound);
                onChange(item.id);
              }}
              className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--signal)] ${
                active
                  ? 'text-[var(--gray-1)]'
                  : 'border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)] hover:text-[var(--gray-12)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={
                    reduced
                      ? { duration: 0.06 }
                      : { type: 'spring', stiffness: 460, damping: 34, mass: 0.7 }
                  }
                  className="absolute inset-0 rounded-lg bg-[var(--gray-12)] shadow-xs z-0"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {item.icon && (
                  <span className={active ? 'text-[var(--signal)]' : ''}>{item.icon}</span>
                )}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`font-mono-tabular text-[10.5px] ${
                      active ? 'text-[var(--gray-1)]/75' : 'text-[var(--gray-7)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] w-fit ${className}`}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (!active) playSound(sound);
              onChange(item.id);
            }}
            className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--signal)] ${
              active ? 'text-[var(--gray-12)]' : 'text-[var(--gray-8)] hover:text-[var(--gray-12)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={
                  reduced
                    ? { duration: 0.06 }
                    : { type: 'spring', stiffness: 460, damping: 34, mass: 0.7 }
                }
                className="absolute inset-0 rounded-lg bg-[var(--gray-1)] border border-[var(--gray-4)] shadow-xs z-0"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon && (
                <span className={active ? 'text-[var(--signal)]' : ''}>{item.icon}</span>
              )}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="font-mono-tabular text-[10.5px] text-[var(--gray-7)]">
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
