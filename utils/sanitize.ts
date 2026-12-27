import { marked } from 'marked';

// Configure marked cleanly with heading IDs for TOC
marked.setOptions({
  gfm: true,
  breaks: true,
});

const ALLOWED_ELEMENTS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'br', 'hr', 'blockquote', 'pre', 'code',
  'ul', 'ol', 'li', 'strong', 'em', 'del', 's',
  'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'span', 'div', 'input', 'kbd', 'mark', 'sup', 'sub',
];

const ALLOWED_ATTRIBUTES = [
  'href', 'title', 'target', 'rel', 'src', 'alt',
  'class', 'id', 'type', 'checked', 'disabled',
];

let domPurifyPromise: Promise<{ sanitize: (html: string, cfg?: Record<string, unknown>) => string }> | null = null;

function loadDOMPurify() {
  domPurifyPromise ??= import('dompurify').then((mod) => (mod.default ?? mod) as unknown as {
    sanitize: (html: string, cfg?: Record<string, unknown>) => string;
  });
  return domPurifyPromise;
}

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\u4e00-\u9fa5a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 48);
}

export function extractTocHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let inCodeBlock = false;
  const used = new Map<string, number>();

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const m = line.match(/^(#{2,3})\s+(.+)$/);
    if (m) {
      const level = m[1].length;
      const text = m[2].replace(/[*_`~]/g, '').trim();
      const base = slugifyHeading(text) || `section-${headings.length + 1}`;
      const count = used.get(base) || 0;
      used.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count}`;
      headings.push({ id, text, level });
    }
  }
  return headings;
}

/**
 * Safely renders Markdown into an element using the native Sanitizer API (`Element.setHTML`)
 * when available, lazily falling back to DOMPurify in browsers without native Sanitizer support.
 */
export async function renderSafeMarkdownInto(container: HTMLElement, markdown: string): Promise<void> {
  const rawHtml = await marked.parse(markdown || '');

  const hasNativeSanitizer = 'setHTML' in Element.prototype;
  if (hasNativeSanitizer) {
    (container as HTMLElement & {
      setHTML: (html: string, opts?: { sanitizer?: { elements: string[]; attributes: string[] } }) => void;
    }).setHTML(rawHtml, {
      sanitizer: {
        elements: ALLOWED_ELEMENTS,
        attributes: ALLOWED_ATTRIBUTES,
      },
    });
  } else {
    const DOMPurify = await loadDOMPurify();
    container.innerHTML = DOMPurify.sanitize(rawHtml, {
      ALLOWED_TAGS: [...ALLOWED_ELEMENTS, '#text'],
      ALLOWED_ATTR: ALLOWED_ATTRIBUTES,
      ALLOW_ARIA_ATTR: false,
      ALLOW_DATA_ATTR: false,
      KEEP_CONTENT: false,
    });
  }

  // Assign deterministic heading IDs for TOC navigation & ensure external links open safely
  const used = new Map<string, number>();
  container.querySelectorAll('h2, h3').forEach((el, idx) => {
    const text = el.textContent?.trim() || '';
    const base = slugifyHeading(text) || `section-${idx + 1}`;
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    el.id = count === 0 ? base : `${base}-${count}`;
  });

  container.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (/^https?:\/\//i.test(href)) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
  });
}
