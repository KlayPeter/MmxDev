import { marked } from 'marked';
import { playSound } from './sound';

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
 * Pure DOM-node single-pass syntax highlighter (100% XSS-safe, zero innerHTML).
 * Produces warm-espresso colored token spans for TS/JS/Bash/CSS/JSON/YAML snippets.
 */
const TOKEN_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|(?<!\S)#[^\n]*)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(const|let|var|function|return|export|import|from|default|interface|type|class|extends|implements|async|await|if|else|for|while|switch|case|break|continue|new|try|catch|throw|typeof|in|of|true|false|null|undefined|sudo|npm|npx|yarn|git|cd|mkdir|cp|rm|sh|echo|hexo|vite|docker)\b|\b(Promise|Array|Map|Set|Record|Partial|Omit|HTMLElement|React|FC|string|number|boolean|void|any|unknown)\b|\b(\d+(?:\.\d+)?(?:px|rem|em|ms|s|%)?)\b|\b([a-zA-Z_$][\w$]*)(?=\s*\()/g;

function highlightCodeElement(codeEl: HTMLElement, rawText: string) {
  const frag = document.createDocumentFragment();
  let lastIndex = 0;
  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_REGEX.exec(rawText)) !== null) {
    if (match.index > lastIndex) {
      frag.appendChild(document.createTextNode(rawText.slice(lastIndex, match.index)));
    }
    const span = document.createElement('span');
    if (match[1]) span.className = 'tok-comment';
    else if (match[2]) span.className = 'tok-string';
    else if (match[3]) span.className = 'tok-keyword';
    else if (match[4]) span.className = 'tok-type';
    else if (match[5]) span.className = 'tok-number';
    else if (match[6]) span.className = 'tok-fn';
    span.textContent = match[0];
    frag.appendChild(span);
    lastIndex = TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < rawText.length) {
    frag.appendChild(document.createTextNode(rawText.slice(lastIndex)));
  }

  codeEl.replaceChildren(frag);
}

function enhanceCodeBlocks(container: HTMLElement) {
  const pres = Array.from(container.querySelectorAll('pre'));
  for (const pre of pres) {
    if (pre.parentElement?.classList.contains('code-block-wrap')) continue;
    const codeEl = pre.querySelector('code');
    if (!codeEl) continue;

    const rawText = codeEl.textContent || '';
    const langMatch = codeEl.className.match(/language-([a-zA-Z0-9_+-]+)/);
    const lang = langMatch ? langMatch[1] : 'code';

    highlightCodeElement(codeEl, rawText);

    const wrap = document.createElement('div');
    wrap.className = 'code-block-wrap';

    const header = document.createElement('div');
    header.className = 'code-block-header';

    const langSpan = document.createElement('span');
    langSpan.className = 'code-block-lang';
    langSpan.textContent = lang;

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-copy-btn';
    copyBtn.textContent = '复制代码';
    copyBtn.setAttribute('aria-label', `复制 ${lang} 代码`);

    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(rawText);
        } else {
          const ta = document.createElement('textarea');
          ta.value = rawText;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        playSound('pop');
        copyBtn.textContent = '已复制 ✓';
        copyBtn.setAttribute('data-copied', 'true');
        window.setTimeout(() => {
          copyBtn.textContent = '复制代码';
          copyBtn.removeAttribute('data-copied');
        }, 1800);
      } catch {
        copyBtn.textContent = '复制失败';
      }
    });

    header.appendChild(langSpan);
    header.appendChild(copyBtn);

    pre.parentNode?.insertBefore(wrap, pre);
    wrap.appendChild(header);
    wrap.appendChild(pre);
  }
}

/**
 * Safely renders Markdown into an element using the native Sanitizer API (`Element.setHTML`)
 * when available, lazily falling back to DOMPurify in browsers without native Sanitizer support,
 * then applies DOM-safe syntax highlighting and copy buttons to code blocks.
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

  // Prevent third-party CDN anti-hotlink Referer blocks (e.g. cnblogs) & lazy-load images
  container.querySelectorAll('img').forEach((img) => {
    img.setAttribute('referrerpolicy', 'no-referrer');
    img.setAttribute('loading', 'lazy');
  });

  enhanceCodeBlocks(container);
}
