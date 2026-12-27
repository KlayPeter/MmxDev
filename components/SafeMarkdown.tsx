import React, { useEffect, useRef } from 'react';
import { renderSafeMarkdownInto } from '../utils/sanitize';

interface SafeMarkdownProps {
  markdown: string;
  className?: string;
}

export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ markdown, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const el = containerRef.current;
    if (!el) return;

    renderSafeMarkdownInto(el, markdown).catch(() => {
      if (!cancelled && el) {
        el.textContent = markdown;
      }
    });

    return () => {
      cancelled = true;
    };
  }, [markdown]);

  return <div ref={containerRef} className={`md-content ${className}`} />;
};
