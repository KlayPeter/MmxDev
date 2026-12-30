import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Code,
  DownloadSimple,
  Feather,
  FolderOpen,
  MapPin,
  Smiley,
} from '@phosphor-icons/react';
import {
  BUILTIN_ARTICLES,
  getArticleContentSync,
  loadArticleContent,
} from '../data/articles';
import { contentStore, downloadTextFile } from '../services/contentStore';
import { useToast } from '../context/ToastContext';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { ScrollSpyToc } from '../components/ScrollSpyToc';
import { extractTocHeadings } from '../utils/sanitize';
import { CrosshairDivider } from '../components/ArchitecturalFrame';
import { playSound } from '../utils/sound';

const ArticleDetail: React.FC = () => {
  const { slug } = useParams();
  const { showToast } = useToast();
  const [progress, setProgress] = useState(0);
  const [renderTick, setRenderTick] = useState(0);

  const allArticles = useMemo(
    () => [...contentStore.getDraftArticles(), ...BUILTIN_ARTICLES],
    []
  );

  const article = allArticles.find((a) => a.slug === slug);
  const [rawContent, setRawContent] = useState<string>(
    () => getArticleContentSync(article) ?? ''
  );
  const [loadingBody, setLoadingBody] = useState<boolean>(
    () => Boolean(article && getArticleContentSync(article) === null)
  );

  useEffect(() => {
    let cancelled = false;
    if (!article) {
      setRawContent('');
      setLoadingBody(false);
      return;
    }
    const sync = getArticleContentSync(article);
    if (sync !== null) {
      setRawContent(sync);
      setLoadingBody(false);
      return;
    }
    setLoadingBody(true);
    loadArticleContent(article)
      .then((body) => {
        if (!cancelled) {
          setRawContent(body);
          setLoadingBody(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRawContent('');
          setLoadingBody(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [article]);
  const sameSectionArticles = useMemo(() => {
    if (!article) return [];
    const sec = article.section ?? 'blog';
    return allArticles.filter((a) => (a.section ?? 'blog') === sec);
  }, [allArticles, article]);

  const secIndex = article ? sameSectionArticles.findIndex((a) => a.slug === article.slug) : -1;
  const prevArticle = secIndex > 0 ? sameSectionArticles[secIndex - 1] : undefined;
  const nextArticle =
    secIndex >= 0 && secIndex < sameSectionArticles.length - 1
      ? sameSectionArticles[secIndex + 1]
      : undefined;

  const isLifeEssay = article?.section === 'life';
  const backUrl = isLifeEssay ? '/writing?tab=life' : '/writing';
  const backLabel = isLifeEssay ? '返回生活写作' : '返回技术博客';

  const cleanedMarkdown = useMemo(() => {
    if (!rawContent) return '';
    // Avoid duplicating the header H1 if the Markdown source starts with a top-level `# Title`
    return rawContent.replace(/^\s*#\s+[^\n]+\n+/, '');
  }, [rawContent]);

  const headings = useMemo(
    () => (cleanedMarkdown ? extractTocHeadings(cleanedMarkdown) : []),
    [cleanedMarkdown]
  );

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const total = el.scrollHeight - el.clientHeight;
      setProgress(total > 0 ? Math.min(100, (el.scrollTop / total) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  if (!article) {
    return (
      <div className="py-24 text-center space-y-4">
        <p className="font-mono text-[12px] text-[var(--gray-7)]">404 · ARTICLE NOT FOUND</p>
        <h1 className="text-xl font-semibold text-[var(--gray-12)]">未找到这篇文章</h1>
        <Link
          to="/writing"
          className="inline-flex items-center gap-1.5 text-[13px] text-[var(--signal)] hover:underline"
        >
          <ArrowLeft size={14} />
          <span>返回写作列表</span>
        </Link>
      </div>
    );
  }

  return (
    <article className="pt-8">
      {/* Subtle Top Reading Progress Line */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 h-[2px] bg-[var(--signal)] z-50 transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />

      <div className="flex items-center justify-between gap-3 mb-8">
        <Link
          to={backUrl}
          onClick={() => playSound('tick')}
          className="inline-flex items-center gap-1.5 text-[13px] text-[var(--gray-8)] hover:text-[var(--gray-12)] transition-colors"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            playSound('click');
            downloadTextFile(
              `${article.slug}.md`,
              `---\ntitle: ${article.title}\ndate: ${article.date}\ncategory: ${article.category}\n---\n\n${rawContent}`
            );
            showToast({ text: `已导出 ${article.slug}.md`, tone: 'success' });
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] text-[11.5px] font-mono text-[var(--gray-9)] hover:text-[var(--gray-12)] cursor-pointer"
        >
          <DownloadSimple size={13} aria-hidden="true" />
          <span>下载 MD</span>
        </button>
      </div>

      {/* Article Header */}
      <header className="space-y-4 pb-7 mb-8 hairline-dashed-b">
        <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11.5px] text-[var(--gray-8)]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--gray-12)] text-[var(--gray-1)]">
            {isLifeEssay ? <Feather size={11} /> : <Code size={11} />}
            <span>{isLifeEssay ? '生活写作' : '技术博客'}</span>
          </span>
          <span className="px-2 py-0.5 rounded bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-11)]">
            {article.category}
          </span>
          <span>{article.date}</span>
          {article.readingMinutes && (
            <span className="inline-flex items-center gap-1">
              <Clock size={12} aria-hidden="true" />
              约 {article.readingMinutes} 分钟
            </span>
          )}
          {article.mood && (
            <span className="inline-flex items-center gap-1">
              <Smiley size={12} aria-hidden="true" />
              {article.mood}
            </span>
          )}
          {article.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} aria-hidden="true" />
              {article.location}
            </span>
          )}
          {article.isArchive && (
            <span className="px-2 py-0.5 rounded bg-[var(--signal-soft)] text-[var(--signal)] border border-[var(--signal-border)]">
              建站复盘归档
            </span>
          )}
          {article.isMock && (
            <span className="px-2 py-0.5 rounded bg-[var(--signal-soft)] text-[var(--signal)] border border-[var(--signal-border)]">
              Mock 模板
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-[30px] font-semibold tracking-[-0.025em] leading-snug text-[var(--gray-12)]">
          {article.title}
        </h1>

        {article.summary && (
          <p className="text-[14.5px] leading-relaxed text-[var(--gray-8)]">{article.summary}</p>
        )}

        <div className="flex flex-wrap gap-1.5 pt-1">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md font-mono text-[11px] bg-[var(--surface-1)] border border-[var(--gray-4)] text-[var(--gray-9)]"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Archive Links Box if applicable */}
        {(article.liveUrl || article.repoUrl || article.localPath) && (
          <div className="mt-4 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-mono">
            {article.liveUrl && (
              <a
                href={article.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--signal)] hover:underline"
              >
                <span>在线站点</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            )}
            {article.repoUrl && (
              <a
                href={article.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--gray-11)] hover:text-[var(--signal)]"
              >
                <span>GitHub 仓库</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            )}
            {article.localPath && (
              <span className="inline-flex items-center gap-1 text-[var(--gray-7)]">
                <FolderOpen size={13} aria-hidden="true" />
                <span>{article.localPath}</span>
              </span>
            )}
          </div>
        )}
      </header>

      {/* Dual-mode Scroll-Spy TOC (Right Margin on XL / Collapsible on smaller screens) */}
      <ScrollSpyToc headings={headings} renderTick={renderTick} />

      {/* Markdown Body (with lazy loading shimmer) */}
      {loadingBody ? (
        <div className="space-y-4 py-4 animate-pulse" aria-label="文章正文加载中">
          <div className="h-5 w-2/3 rounded bg-[var(--gray-3)]" />
          <div className="h-4 w-full rounded bg-[var(--gray-3)]" />
          <div className="h-4 w-5/6 rounded bg-[var(--gray-3)]" />
          <div className="h-32 w-full rounded-xl bg-[var(--surface-1)] border border-[var(--gray-4)]" />
          <div className="h-4 w-4/5 rounded bg-[var(--gray-3)]" />
        </div>
      ) : (
        <SafeMarkdown
          markdown={cleanedMarkdown}
          onRendered={() => setRenderTick((t) => t + 1)}
        />
      )}

      <CrosshairDivider className="my-12" />

      {/* Prev / Next Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {prevArticle ? (
          <Link
            to={`/writing/${prevArticle.slug}`}
            onClick={() => playSound('tick')}
            className="group p-4 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] hover:border-[var(--gray-6)] transition-colors"
          >
            <div className="font-mono text-[10.5px] text-[var(--gray-7)] mb-1">← 上一篇</div>
            <div className="text-[13.5px] font-medium text-[var(--gray-12)] group-hover:text-[var(--signal)] line-clamp-1">
              {prevArticle.title}
            </div>
          </Link>
        ) : (
          <div />
        )}
        {nextArticle && (
          <Link
            to={`/writing/${nextArticle.slug}`}
            onClick={() => playSound('tick')}
            className="group p-4 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] hover:border-[var(--gray-6)] transition-colors text-left sm:text-right"
          >
            <div className="font-mono text-[10.5px] text-[var(--gray-7)] mb-1">下一篇 →</div>
            <div className="text-[13.5px] font-medium text-[var(--gray-12)] group-hover:text-[var(--signal)] line-clamp-1">
              {nextArticle.title}
            </div>
          </Link>
        )}
      </div>
    </article>
  );
};

export default ArticleDetail;
