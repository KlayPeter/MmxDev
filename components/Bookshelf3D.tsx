import React, { useState } from 'react';
import { BookOpen } from '@phosphor-icons/react';
import { BOOKSHELF_ITEMS } from '../data/media';
import { playSound } from '../utils/sound';

/**
 * Interactive 3D-perspective book spine shelf inspired by cali.so's "珍藏书架".
 * Clicking any spine rotates it front-facing to display cover details and reading takeaways.
 */
export const Bookshelf3D: React.FC = () => {
  const [selectedId, setSelectedId] = useState(BOOKSHELF_ITEMS[0].id);
  const selected = BOOKSHELF_ITEMS.find((b) => b.id === selectedId) ?? BOOKSHELF_ITEMS[0];

  return (
    <div className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-5 sm:p-6">
      <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
        {/* Book Spines & Shelf */}
        <div className="w-full md:w-auto flex flex-col items-center">
          <div className="flex items-end justify-center gap-2 sm:gap-2.5 min-h-[218px] px-2">
            {BOOKSHELF_ITEMS.map((book) => {
              const isOpen = book.id === selectedId;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedId(book.id);
                  }}
                  aria-label={`查看书籍《${book.title}》`}
                  aria-pressed={isOpen}
                  style={{
                    height: `${book.height}px`,
                    width: isOpen ? '122px' : `${book.thickness}px`,
                    backgroundColor: book.spineColor,
                    color: book.textColor,
                  }}
                  className={`relative rounded-[4px] border border-black/25 shadow-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden cursor-pointer flex flex-col justify-between text-left focus-visible:outline-2 focus-visible:outline-[var(--signal)] ${
                    isOpen ? '-translate-y-1.5 shadow-xl' : 'hover:-translate-y-1 opacity-90 hover:opacity-100'
                  }`}
                >
                  {/* Subtle book spine light crease */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-white/20 to-transparent pointer-events-none"
                  />

                  {isOpen ? (
                    <div className="p-3 h-full flex flex-col justify-between">
                      <div className="font-mono text-[9px] uppercase tracking-wider opacity-75">
                        {book.category}
                      </div>
                      <div className="space-y-1">
                        <div className="text-[13px] font-bold leading-snug">{book.title}</div>
                        <div className="text-[10px] opacity-80 leading-tight">{book.subtitle}</div>
                      </div>
                      <div className="text-[9px] font-mono opacity-70 truncate border-t border-white/15 pt-1.5">
                        {book.author}
                      </div>
                    </div>
                  ) : (
                    <div className="h-full w-full flex items-center justify-center px-1 py-3">
                      <span
                        className="text-[11px] font-medium tracking-wide whitespace-nowrap"
                        style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
                      >
                        {book.title}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          {/* Architectural Shelf Ledge */}
          <div
            aria-hidden="true"
            className="w-full max-w-[360px] h-2.5 rounded-full bg-[var(--gray-4)] border border-[var(--gray-5)] shadow-inner"
          />
        </div>

        {/* Selected Book Takeaway Card */}
        <div className="flex-1 w-full space-y-2.5 md:pb-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--signal)]">
            <BookOpen size={13} weight="duotone" aria-hidden="true" />
            <span>{selected.category}</span>
          </div>
          <h3 className="text-[17px] font-semibold tracking-tight text-[var(--gray-12)]">
            《{selected.title}》
          </h3>
          <p className="text-[12px] text-[var(--gray-8)]">
            {selected.subtitle} · {selected.author}
          </p>
          <p className="text-[13px] leading-relaxed text-[var(--gray-10)] pt-1">
            {selected.takeaway}
          </p>
        </div>
      </div>
    </div>
  );
};
