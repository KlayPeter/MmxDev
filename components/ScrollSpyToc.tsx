import React, { useEffect, useState } from 'react';
import { ListBullets } from '@phosphor-icons/react';
import { TocHeading } from '../utils/sanitize';
import { playSound } from '../utils/sound';

interface ScrollSpyTocProps {
  headings: TocHeading[];
  /** Incremented by SafeMarkdown's `onRendered` callback so TOC binds deterministically without timers. */
  renderTick?: number;
}

/**
 * Dual-mode Editorial TOC:
 * - On wide screens (`xl:block`), floats cleanly in the right architectural margin
 *   with IntersectionObserver Scroll-Spy active highlighting.
 * - On smaller viewports (`xl:hidden`), collapses neatly above the article body.
 */
export const ScrollSpyToc: React.FC<ScrollSpyTocProps> = ({ headings, renderTick = 0 }) => {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');

  useEffect(() => {
    if (headings.length === 0) return;
    setActiveId(headings[0].id);

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-12% 0px -70% 0px', threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));

    const onScrollFallback = () => {
      let current = headings[0].id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top <= 120) {
          current = h.id;
        }
      }
      setActiveId(current);
    };

    window.addEventListener('scroll', onScrollFallback, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollFallback);
    };
  }, [headings, renderTick]);

  if (headings.length < 2) return null;

  const scrollToHeading = (id: string) => {
    playSound('tick');
    setActiveId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Mobile / Medium Compact Collapsible TOC */}
      <details className="xl:hidden mb-8 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] px-4 py-3 text-[13px]">
        <summary className="font-mono text-[11.5px] uppercase tracking-wider text-[var(--gray-8)] cursor-pointer select-none flex items-center gap-2">
          <ListBullets size={14} className="text-[var(--signal)] shrink-0" aria-hidden="true" />
          <span>目录大纲 · TOC ({headings.length})</span>
        </summary>
        <ul className="mt-3 space-y-1.5 pt-2 hairline-dashed-t">
          {headings.map((h) => (
            <li key={h.id} className={h.level === 3 ? 'pl-4' : ''}>
              <button
                type="button"
                onClick={() => scrollToHeading(h.id)}
                className={`text-left transition-colors cursor-pointer ${
                  activeId === h.id
                    ? 'text-[var(--signal)] font-medium'
                    : 'text-[var(--gray-9)] hover:text-[var(--gray-12)]'
                }`}
              >
                {h.text}
              </button>
            </li>
          ))}
        </ul>
      </details>

      {/* Wide-Screen Sticky Right-Margin Scroll-Spy TOC */}
      <aside
        aria-label="文章目录导航"
        className="hidden xl:block fixed top-24 left-[calc(50%+430px)] w-52 max-h-[calc(100dvh-10rem)] overflow-y-auto pr-2 z-20"
      >
        <div className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-widest text-[var(--gray-7)] mb-3">
          <ListBullets size={13} className="text-[var(--signal)]" aria-hidden="true" />
          <span>ON THIS PAGE</span>
        </div>
        <ul className="space-y-1 border-l border-[var(--gray-4)]">
          {headings.map((h) => {
            const active = activeId === h.id;
            return (
              <li key={h.id}>
                <button
                  type="button"
                  onClick={() => scrollToHeading(h.id)}
                  className={`block w-full text-left py-1 text-[12px] leading-snug transition-colors border-l-2 -ml-px cursor-pointer ${
                    h.level === 3 ? 'pl-5' : 'pl-3'
                  } ${
                    active
                      ? 'border-[var(--signal)] text-[var(--signal)] font-medium'
                      : 'border-transparent text-[var(--gray-8)] hover:text-[var(--gray-12)] hover:border-[var(--gray-6)]'
                  }`}
                >
                  <span className="line-clamp-2">{h.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
    </>
  );
};
