import { Article, ContentRepository, MediaPhoto, Memo } from '../types';
import { INITIAL_MEMOS } from '../data/memos';

const STORAGE_KEYS = {
  memos: 'mmxdev:v2:memos',
  draftArticles: 'mmxdev:v2:draft-articles',
  userPhotos: 'mmxdev:v2:user-photos',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or restricted mode
  }
}

/**
 * 本地持久化存储实现（前端先行）。
 * 后续接入后端 API（如复用 mmx-blog-api / Express / Supabase）时，
 * 只需新建 ApiContentRepository 实现 ContentRepository 接口并替换下方导出即可。
 */
class LocalContentRepository implements ContentRepository {
  getMemos(): Memo[] {
    const stored = readStorage<Memo[] | null>(STORAGE_KEYS.memos, null);
    if (!stored) {
      writeStorage(STORAGE_KEYS.memos, INITIAL_MEMOS);
      return INITIAL_MEMOS;
    }
    return stored;
  }

  saveMemo(input: Omit<Memo, 'id' | 'createdAt'>): Memo {
    const memos = this.getMemos();
    const next: Memo = {
      ...input,
      id: `memo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      isMock: false,
    };
    const updated = [next, ...memos];
    writeStorage(STORAGE_KEYS.memos, updated);
    return next;
  }

  updateMemo(id: string, patch: Partial<Memo>): Memo[] {
    const updated = this.getMemos().map((m) => (m.id === id ? { ...m, ...patch } : m));
    writeStorage(STORAGE_KEYS.memos, updated);
    return updated;
  }

  deleteMemo(id: string): Memo[] {
    const updated = this.getMemos().filter((m) => m.id !== id);
    writeStorage(STORAGE_KEYS.memos, updated);
    return updated;
  }

  restoreMemo(memo: Memo): Memo[] {
    const current = this.getMemos();
    if (current.some((m) => m.id === memo.id)) return current;
    const updated = [memo, ...current].sort((a, b) =>
      a.createdAt < b.createdAt ? 1 : -1
    );
    writeStorage(STORAGE_KEYS.memos, updated);
    return updated;
  }

  getDraftArticles(): Article[] {
    return readStorage<Article[]>(STORAGE_KEYS.draftArticles, []).map((a) => ({
      ...a,
      section: a.section === 'life' ? 'life' : 'blog',
    }));
  }

  saveDraftArticle(input: Omit<Article, 'id' | 'slug' | 'year'>): Article {
    const drafts = this.getDraftArticles();
    const id = `draft-${Date.now()}`;
    const slug = `draft-${Date.now().toString(36)}`;
    const year = input.date.slice(0, 4) || String(new Date().getFullYear());
    const created: Article = {
      ...input,
      id,
      slug,
      year,
      isLocalDraft: true,
      isMock: false,
    };
    const updated = [created, ...drafts];
    writeStorage(STORAGE_KEYS.draftArticles, updated);
    return created;
  }

  deleteDraftArticle(id: string): Article[] {
    const updated = this.getDraftArticles().filter((a) => a.id !== id);
    writeStorage(STORAGE_KEYS.draftArticles, updated);
    return updated;
  }

  restoreDraftArticle(article: Article): Article[] {
    const current = this.getDraftArticles();
    if (current.some((a) => a.id === article.id)) return current;
    const updated = [article, ...current];
    writeStorage(STORAGE_KEYS.draftArticles, updated);
    return updated;
  }

  getUserPhotos(): MediaPhoto[] {
    return readStorage<MediaPhoto[]>(STORAGE_KEYS.userPhotos, []);
  }

  saveUserPhoto(input: Omit<MediaPhoto, 'id'>): MediaPhoto {
    const existing = this.getUserPhotos();
    const created: MediaPhoto = {
      ...input,
      id: `photo-user-${Date.now()}`,
      isUserAdded: true,
      isMock: false,
    };
    const updated = [created, ...existing];
    writeStorage(STORAGE_KEYS.userPhotos, updated);
    return created;
  }

  deleteUserPhoto(id: string): MediaPhoto[] {
    const updated = this.getUserPhotos().filter((p) => p.id !== id);
    writeStorage(STORAGE_KEYS.userPhotos, updated);
    return updated;
  }

  restoreUserPhoto(photo: MediaPhoto): MediaPhoto[] {
    const current = this.getUserPhotos();
    if (current.some((p) => p.id === photo.id)) return current;
    const updated = [photo, ...current];
    writeStorage(STORAGE_KEYS.userPhotos, updated);
    return updated;
  }
}

export const contentStore = new LocalContentRepository();

export function downloadTextFile(filename: string, content: string, mime = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportMemosToMarkdown(memos: Memo[]): string {
  const header = `# MMX.dev 随手记导出\n\n> 导出时间：${new Date().toLocaleString('zh-CN')} · 共 ${memos.length} 条\n\n---\n\n`;
  const body = memos
    .map((m) => {
      const dt = new Date(m.createdAt).toLocaleString('zh-CN');
      const tags = m.tags.length ? m.tags.map((t) => `#${t}`).join(' ') : '';
      return `## ${dt} · [${m.category}]${m.pinned ? ' [置顶]' : ''}\n\n${m.content}\n\n${tags ? `> ${tags}\n\n` : ''}---\n`;
    })
    .join('\n');
  return header + body;
}
