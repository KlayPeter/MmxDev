import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const VIRTUAL_META_ID = 'virtual:mmx-articles-meta';
const RESOLVED_VIRTUAL_META_ID = '\0' + VIRTUAL_META_ID;

function parseFrontmatterNode(raw: string) {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/^\ufeff/, '').trimStart();
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {} as Record<string, string | string[]>, content: normalized.trim() };
  }
  const yamlBlock = match[1];
  const body = match[2].trim();
  const data: Record<string, string | string[]> = {};

  let currentArrayKey: string | null = null;
  for (const line of yamlBlock.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (trimmed.startsWith('- ') && currentArrayKey) {
      const val = trimmed.slice(2).trim().replace(/^['"]|['"]$/g, '').replace(/\\"/g, '"');
      const existing = data[currentArrayKey];
      if (Array.isArray(existing)) existing.push(val);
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

function estimateMinutesNode(markdown: string): number {
  const clean = markdown.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>\-\[\]()]/g, ' ');
  const cjkChars = (clean.match(/[\u4e00-\u9fa5]/g) || []).length;
  const words = (clean.replace(/[\u4e00-\u9fa5]/g, ' ').match(/\b\w+\b/g) || []).length;
  return Math.max(1, Math.ceil((cjkChars + words) / 360));
}

function collectArticlesMeta(rootDir: string) {
  const groups: Array<{
    relDir: string;
    defaultSection: 'blog' | 'life';
    isArchive: boolean;
  }> = [
    { relDir: 'content/blog', defaultSection: 'blog', isArchive: false },
    { relDir: 'content/life', defaultSection: 'life', isArchive: false },
    { relDir: 'content/notes', defaultSection: 'blog', isArchive: true },
  ];

  const entries: Record<string, unknown>[] = [];

  for (const g of groups) {
    const absDir = path.resolve(rootDir, g.relDir);
    if (!fs.existsSync(absDir)) continue;
    const files = fs
      .readdirSync(absDir)
      .filter((f) => f.toLowerCase().endsWith('.md'))
      .sort();

    for (const file of files) {
      const fullPath = path.join(absDir, file);
      const raw = fs.readFileSync(fullPath, 'utf-8');
      const slug = file.replace(/\.md$/i, '');
      const { data, content } = parseFrontmatterNode(raw);
      const date = typeof data.date === 'string' ? data.date.slice(0, 10) : '2025-01-01';
      const tags = Array.isArray(data.tags) ? data.tags : [];
      const section =
        data.section === 'life' || data.section === 'blog' ? data.section : g.defaultSection;

      entries.push({
        slug,
        globKey: `../${g.relDir}/${file}`,
        title: typeof data.title === 'string' ? data.title : slug,
        summary: typeof data.summary === 'string' ? data.summary : '',
        date,
        year: date.slice(0, 4),
        section,
        category:
          typeof data.category === 'string'
            ? data.category
            : section === 'life'
            ? '生活随笔'
            : '技术博客',
        tags,
        readingMinutes: estimateMinutesNode(content),
        mood: typeof data.mood === 'string' ? data.mood : undefined,
        location: typeof data.location === 'string' ? data.location : undefined,
        repoUrl: typeof data.repoUrl === 'string' ? data.repoUrl : undefined,
        liveUrl: typeof data.liveUrl === 'string' ? data.liveUrl : undefined,
        localPath: typeof data.localPath === 'string' ? data.localPath : undefined,
        isArchive: g.isArchive,
        fromLegacy: data.source === 'legacy-blog',
        isMock: data.isMock === 'true',
      });
    }
  }

  return entries;
}

/**
 * Emits lightweight JSON metadata for all local Markdown files at build/dev time,
 * keeping full Markdown bodies out of the initial JS bundle (loaded lazily per article).
 */
function mmxArticlesMetaPlugin(): Plugin {
  const rootDir = __dirname;
  return {
    name: 'mmx-articles-meta',
    resolveId(id) {
      if (id === VIRTUAL_META_ID) return RESOLVED_VIRTUAL_META_ID;
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_META_ID) {
        const meta = collectArticlesMeta(rootDir);
        return `export default ${JSON.stringify(meta)};`;
      }
      return null;
    },
    handleHotUpdate({ file, server }) {
      const normalized = file.replace(/\\/g, '/');
      if (normalized.includes('/content/') && normalized.endsWith('.md')) {
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_META_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react(), tailwindcss(), mmxArticlesMetaPlugin()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const norm = id.replace(/\\/g, '/');
            if (!norm.includes('/node_modules/')) return undefined;
            if (
              norm.includes('/node_modules/react/') ||
              norm.includes('/node_modules/react-dom/') ||
              norm.includes('/node_modules/react-router') ||
              norm.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (norm.includes('/node_modules/motion/') || norm.includes('/node_modules/framer-motion/')) {
              return 'vendor-motion';
            }
            if (norm.includes('/node_modules/@phosphor-icons/')) {
              return 'vendor-icons';
            }
            if (norm.includes('/node_modules/cobe/')) {
              return 'vendor-cobe';
            }
            if (norm.includes('/node_modules/marked/') || norm.includes('/node_modules/dompurify/')) {
              return 'vendor-markdown';
            }
            return undefined;
          },
        },
      },
    },
  };
});
