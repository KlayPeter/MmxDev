import React, { useState } from 'react';
import { BookOpen } from '@phosphor-icons/react';
import { BOOKSHELF_ITEMS } from '../data/media';
import { playSound } from '../utils/sound';

const COVER_WIDTH = 136;

/**
 * True CSS 3D (`preserve-3d` + continuous `rotateY`) interactive bookshelf inspired by cali.so.
 * Each book is a single persistent 3D cuboid (left spine + front cover + right striped page-edge
 * + back board) so clicking any spine smoothly swings the volume open by 104° in real 3D space
 * without unmounting/remounting DOM faces.
 */
export const Bookshelf3D: React.FC = () => {
  const [selectedId, setSelectedId] = useState(BOOKSHELF_ITEMS[0].id);
  const selected = BOOKSHELF_ITEMS.find((b) => b.id === selectedId) ?? BOOKSHELF_ITEMS[0];

  return (
    <div className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-5 sm:p-6">
      <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
        {/* True CSS 3D Book Spine & Front Cover Stage */}
        <div className="w-full md:w-auto flex flex-col items-center">
          <div className="book-3d-stage flex items-end justify-center gap-2 sm:gap-2.5 min-h-[228px] px-4 pt-4 pb-0.5">
            {BOOKSHELF_ITEMS.map((book) => {
              const isOpen = book.id === selectedId;
              const spineW = book.thickness;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedId(book.id);
                  }}
                  aria-label={`3D 展开书籍《${book.title}》`}
                  aria-pressed={isOpen}
                  style={{
                    height: `${book.height}px`,
                    width: isOpen ? `${COVER_WIDTH + 14}px` : `${spineW}px`,
                    zIndex: isOpen ? 20 : 5,
                  }}
                  className="group relative shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--signal)] rounded-[4px] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  {/* Single persistent 3D Book Volume — smoothly rotates from +88deg (spine) to -16deg (cover) */}
                  <div
                    className="book-3d-volume relative h-full pointer-events-none"
                    style={{
                      width: `${COVER_WIDTH}px`,
                      transformOrigin: 'left center',
                      transform: isOpen
                        ? 'translateX(4px) translateY(-6px) rotateY(-16deg)'
                        : `translateX(${spineW}px) translateY(0px) rotateY(88deg)`,
                    }}
                  >
                    {/* Face 1: Left Spine (hinged at x=0, rotated -90deg so normal points -X; becomes upright at book rotateY(+88deg)) */}
                    <div
                      style={{
                        width: `${spineW}px`,
                        left: `${-spineW}px`,
                        backgroundColor: book.spineColor,
                        color: book.textColor,
                        transformOrigin: 'right center',
                        transform: 'rotateY(-90deg)',
                      }}
                      className="book-3d-face absolute inset-y-0 rounded-l-[4px] border border-black/25 shadow-[inset_-2px_0_6px_rgba(0,0,0,0.22)] flex items-center justify-center px-1 py-3 overflow-hidden"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-white/22 to-transparent"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 inset-x-1.5 h-px bg-white/25"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2.5 inset-x-1.5 h-px bg-white/25"
                      />
                      <span
                        className="text-[11px] font-medium tracking-wide whitespace-nowrap"
                        style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
                      >
                        {book.title}
                      </span>
                    </div>

                    {/* Face 2: Front Cover (at z=0, faces viewer directly when open) */}
                    <div
                      style={{
                        backgroundColor: book.spineColor,
                        color: book.textColor,
                        transform: 'translateZ(0.5px)',
                      }}
                      className={`book-3d-face absolute inset-0 rounded-r-[4px] border border-black/25 p-3 flex flex-col justify-between text-left overflow-hidden transition-shadow duration-500 ${
                        isOpen ? 'shadow-[12px_16px_26px_-8px_rgba(0,0,0,0.36)]' : 'shadow-none'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/25 via-white/10 to-transparent"
                      />
                      <div className="flex items-center justify-between gap-1 pl-1">
                        <span className="font-mono text-[9px] uppercase tracking-wider opacity-80">
                          {book.category}
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                      </div>

                      <div className="space-y-1 my-auto pl-1">
                        <div className="text-[13.5px] font-bold leading-snug tracking-tight">
                          {book.title}
                        </div>
                        <div className="text-[10px] opacity-85 leading-snug">
                          {book.subtitle}
                        </div>
                      </div>

                      <div className="text-[9px] font-mono opacity-80 leading-tight border-t border-white/20 pt-1.5 pl-1 break-words">
                        {book.author}
                      </div>
                    </div>

                    {/* Face 3: Right Paper Pages Thickness Block (hinged at right edge x=COVER_WIDTH, rotated +90deg so normal points +X) */}
                    <div
                      aria-hidden="true"
                      style={{
                        width: `${spineW - 2}px`,
                        left: `${COVER_WIDTH - 1}px`,
                        transformOrigin: 'left center',
                        transform: 'rotateY(90deg)',
                      }}
                      className="book-3d-face book-pages-edge absolute inset-y-[2px] border-y border-r border-black/20 shadow-[inset_2px_0_4px_rgba(0,0,0,0.14)]"
                    />

                    {/* Face 4: Back Cover Board (closes the cuboid at z=-spineW) */}
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundColor: book.spineColor,
                        transform: `translateZ(${-spineW}px) rotateY(180deg)`,
                      }}
                      className="book-3d-face absolute inset-0 rounded-[4px] border border-black/25 brightness-75"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Architectural Shelf Ledge with subtle cast shadow */}
          <div
            aria-hidden="true"
            className="w-full max-w-[400px] h-2.5 rounded-full bg-[var(--gray-4)] border border-[var(--gray-5)] shadow-[0_6px_12px_-4px_rgba(0,0,0,0.16)]"
          />
        </div>

        {/* Selected Book Takeaway */}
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
