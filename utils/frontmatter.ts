export interface ParsedFrontmatter {
  data: Record<string, string | string[]>;
  content: string;
}

/**
 * Lightweight browser-safe YAML frontmatter parser for local Markdown files imported via Vite `?raw`.
 */
export function parseFrontmatter(raw: string): ParsedFrontmatter {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/^\ufeff/, '').trimStart();
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    return { data: {}, content: normalized.trim() };
  }

  const yamlBlock = match[1];
  const body = match[2].trim();
  const data: Record<string, string | string[]> = {};

  let currentArrayKey: string | null = null;
  const lines = yamlBlock.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (trimmed.startsWith('- ') && currentArrayKey) {
      const val = trimmed.slice(2).trim().replace(/^['"]|['"]$/g, '').replace(/\\"/g, '"');
      const existing = data[currentArrayKey];
      if (Array.isArray(existing)) {
        existing.push(val);
      }
      continue;
    }

    const kvMatch = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (kvMatch) {
      const key = kvMatch[1].trim();
      const rawVal = kvMatch[2].trim();

      if (!rawVal) {
        data[key] = [];
        currentArrayKey = key;
      } else {
        currentArrayKey = null;
        data[key] = rawVal.replace(/^['"]|['"]$/g, '').replace(/\\"/g, '"');
      }
    }
  }

  return { data, content: body };
}

export function estimateReadingMinutes(markdown: string): number {
  const clean = markdown.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>\-\[\]()]/g, ' ');
  const cjkChars = (clean.match(/[\u4e00-\u9fa5]/g) || []).length;
  const words = (clean.replace(/[\u4e00-\u9fa5]/g, ' ').match(/\b\w+\b/g) || []).length;
  const totalUnits = cjkChars + words;
  return Math.max(1, Math.ceil(totalUnits / 360));
}
