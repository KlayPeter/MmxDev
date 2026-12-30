import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { renderSafeMarkdownInto } from '../utils/sanitize';
import { NativeDialog } from './NativeDialog';
import { playSound } from '../utils/sound';

interface SafeMarkdownProps {
  markdown: string;
  className?: string;
  onRendered?: () => void;
  enableImageZoom?: boolean;
}

export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({
  markdown,
  className = '',
  onRendered,
  enableImageZoom = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const onRenderedRef = useRef(onRendered);
  onRenderedRef.current = onRendered;

  const [zoomImg, setZoomImg] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const el = containerRef.current;
    if (!el) return;

    renderSafeMarkdownInto(el, markdown)
      .then(() => {
        if (!cancelled) {
          onRenderedRef.current?.();
        }
      })
      .catch(() => {
        if (!cancelled && el) {
          el.textContent = markdown;
          onRenderedRef.current?.();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [markdown]);

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableImageZoom) return;
    const target = e.target;
    if (target instanceof HTMLImageElement && target.src) {
      e.preventDefault();
      playSound('pop');
      setZoomImg({
        src: target.currentSrc || target.src,
        alt: target.alt || '文章配图',
      });
    }
  };

  return (
    <>
      <div
        ref={containerRef}
        onClick={handleContainerClick}
        className={`md-content ${className}`}
      />

      {enableImageZoom && (
        <NativeDialog
          open={zoomImg !== null}
          onClose={() => setZoomImg(null)}
          ariaLabel={zoomImg ? `放大查看图片：${zoomImg.alt}` : '图片预览'}
          className="w-full max-w-4xl"
        >
          {zoomImg && (
            <div className="flex flex-col max-h-[90dvh]">
              <div className="bg-[#0f0d0a] flex items-center justify-center p-3 sm:p-5 overflow-auto">
                <img
                  src={zoomImg.src}
                  alt={zoomImg.alt}
                  referrerPolicy="no-referrer"
                  className="max-h-[72dvh] max-w-full w-auto h-auto object-contain rounded-lg"
                />
              </div>
              <div className="px-4 py-3 bg-[var(--gray-1)] hairline-t flex items-center justify-between gap-4 text-[12px]">
                <span className="text-[var(--gray-10)] truncate">{zoomImg.alt}</span>
                <a
                  href={zoomImg.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[var(--signal)] hover:underline shrink-0"
                >
                  <span>打开原图</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </NativeDialog>
      )}
    </>
  );
};
