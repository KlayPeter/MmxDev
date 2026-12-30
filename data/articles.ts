import articlesMeta from 'virtual:mmx-articles-meta';
import { Article } from '../types';
import { estimateReadingMinutes, parseFrontmatter } from '../utils/frontmatter';
import { AI_SKILLS } from './aiSkills';

const THUMB_VARIANTS: NonNullable<Article['thumbVariant']>[] = [
  'dots',
  'grid',
  'waves',
  'blocks',
  'rings',
  'prism',
];

function hashVariant(slug: string): NonNullable<Article['thumbVariant']> {
  let h = 0;
  for (let i = 0; i < slug.length; i++) {
    h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return THUMB_VARIANTS[h % THUMB_VARIANTS.length];
}

// Non-eager lazy Markdown body chunks: each .md body is fetched on demand only when opened!
const markdownLoaders = import.meta.glob('../content/**/*.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>;

const contentCache = new Map<string, string>();

const MARKDOWN_ARTICLES: Article[] = articlesMeta.map((meta) => ({
  id: `${meta.section}-${meta.slug}`,
  slug: meta.slug,
  globKey: meta.globKey,
  title: meta.title,
  summary: meta.summary,
  date: meta.date,
  year: meta.year,
  section: meta.section,
  category: meta.category,
  tags: meta.tags,
  content: '',
  readingMinutes: meta.readingMinutes,
  mood: meta.mood,
  location: meta.location,
  repoUrl: meta.repoUrl,
  liveUrl: meta.liveUrl,
  localPath: meta.localPath,
  isArchive: meta.isArchive,
  fromLegacy: meta.fromLegacy,
  isMock: meta.isMock,
  thumbVariant: hashVariant(meta.slug),
}));

const AI_ESSAY_ARTICLES: Article[] = AI_SKILLS.slice(0, 2).map((item, index) => {
  const date = index === 0 ? '2026-03-01' : '2026-02-20';
  return {
    id: `ai-${item.id}`,
    slug: item.id,
    title: item.title,
    summary: item.summary,
    date,
    year: date.slice(0, 4),
    section: 'blog',
    category: 'AI 工程',
    tags: item.badges,
    content: item.content,
    readingMinutes: estimateReadingMinutes(item.content),
    isArchive: false,
    isMock: false,
    thumbVariant: index === 0 ? 'prism' : 'rings',
  };
});

export const TECH_BLOG_ARTICLES: Article[] = [
  ...AI_ESSAY_ARTICLES,
  ...MARKDOWN_ARTICLES.filter((a) => a.section === 'blog'),
].sort((a, b) => (a.date < b.date ? 1 : -1));

export const LIFE_ESSAY_ARTICLES: Article[] = MARKDOWN_ARTICLES.filter(
  (a) => a.section === 'life'
).sort((a, b) => (a.date < b.date ? 1 : -1));

export const BUILTIN_ARTICLES: Article[] = [
  ...TECH_BLOG_ARTICLES,
  ...LIFE_ESSAY_ARTICLES,
].sort((a, b) => (a.date < b.date ? 1 : -1));

/** Returns article body synchronously if inline (draft/AI essay) or already cached. */
export function getArticleContentSync(article: Article | undefined): string | null {
  if (!article) return null;
  if (article.content) return article.content;
  if (article.globKey && contentCache.has(article.globKey)) {
    return contentCache.get(article.globKey) ?? null;
  }
  return null;
}

/** Lazily loads and parses a local Markdown article body on demand. */
export async function loadArticleContent(article: Article): Promise<string> {
  const cached = getArticleContentSync(article);
  if (cached !== null) return cached;

  if (!article.globKey) return '';
  const loader = markdownLoaders[article.globKey];
  if (!loader) return '';

  const raw = await loader();
  const parsed = parseFrontmatter(raw).content;
  contentCache.set(article.globKey, parsed);
  return parsed;
}
