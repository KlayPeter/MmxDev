import React, { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Archive,
  ArrowUpRight,
  DownloadSimple,
  MagnifyingGlass,
  NotePencil,
  PaperPlaneTilt,
  PenNib,
  Plus,
  PushPin,
  Trash,
} from '@phosphor-icons/react';
import { PageBanner } from '../components/PageBanner';
import { ArticleThumbnail } from '../components/ArticleThumbnail';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { NativeDialog } from '../components/NativeDialog';
import { BUILTIN_ARTICLES } from '../data/articles';
import { LEGACY_SITES } from '../data/experience';
import {
  contentStore,
  downloadTextFile,
  exportMemosToMarkdown,
} from '../services/contentStore';
import { Article, Memo, MemoCategory } from '../types';
import { estimateReadingMinutes } from '../utils/frontmatter';
import { playSound } from '../utils/sound';

type WritingTab = 'articles' | 'memos' | 'archive';

const MEMO_CATEGORIES: MemoCategory[] = ['灵感', '开发日志', '折腾', '生活'];

const Writing: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as WritingTab) || 'articles';
  const [activeTab, setActiveTab] = useState<WritingTab>(
    ['articles', 'memos', 'archive'].includes(initialTab) ? initialTab : 'articles'
  );

  // Sync URL ?tab=
  useEffect(() => {
    const t = searchParams.get('tab') as WritingTab | null;
    if (t && ['articles', 'memos', 'archive'].includes(t) && t !== activeTab) {
      setActiveTab(t);
    }
  }, [searchParams, activeTab]);

  const switchTab = (tab: WritingTab) => {
    playSound('switch');
    setActiveTab(tab);
    setSearchParams(tab === 'articles' ? {} : { tab });
  };

  // Articles state
  const [draftArticles, setDraftArticles] = useState<Article[]>(() =>
    contentStore.getDraftArticles()
  );
  const [articleQuery, setArticleQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('全部');
  const [draftModalOpen, setDraftModalOpen] = useState(false);

  // New Article Draft form
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState('技术随笔');
  const [draftTags, setDraftTags] = useState('React, 笔记');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftBody, setDraftBody] = useState(
    '## 缘起\n\n在这里用 Markdown 记录你的思考...\n\n```ts\nconsole.log("Hello MMX.dev");\n```'
  );
  const [draftPreview, setDraftPreview] = useState(false);

  // Memos state
  const [memos, setMemos] = useState<Memo[]>(() => contentStore.getMemos());
  const [memoText, setMemoText] = useState('');
  const [memoCategory, setMemoCategory] = useState<MemoCategory>('灵感');
  const [memoTagInput, setMemoTagInput] = useState('');
  const [memoFilter, setMemoFilter] = useState<MemoCategory | '全部'>('全部');
  const [memoSearch, setMemoSearch] = useState('');
  const [editingMemoId, setEditingMemoId] = useState<string | null>(null);
  const [editingMemoText, setEditingMemoText] = useState('');

  const allArticles = useMemo(() => {
    return [...draftArticles, ...BUILTIN_ARTICLES].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [draftArticles]);

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    allArticles.forEach((a) => a.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    return ['全部', ...Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8).map((e) => e[0])];
  }, [allArticles]);

  const filteredArticles = useMemo(() => {
    const q = articleQuery.trim().toLowerCase();
    return allArticles.filter((a) => {
      const matchTag = selectedTag === '全部' || a.tags.includes(selectedTag);
      const matchQ =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q));
      return matchTag && matchQ;
    });
  }, [allArticles, articleQuery, selectedTag]);

  const groupedByYear = useMemo(() => {
    const map = new Map<string, Article[]>();
    filteredArticles.forEach((a) => {
      const list = map.get(a.year) || [];
      list.push(a);
      map.set(a.year, list);
    });
    return Array.from(map.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [filteredArticles]);

  const filteredMemos = useMemo(() => {
    const q = memoSearch.trim().toLowerCase();
    return [...memos]
      .filter((m) => {
        const matchCat = memoFilter === '全部' || m.category === memoFilter;
        const matchQ =
          !q ||
          m.content.toLowerCase().includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q));
        return matchCat && matchQ;
      })
      .sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return a.createdAt < b.createdAt ? 1 : -1;
      });
  }, [memos, memoFilter, memoSearch]);

  const handlePublishMemo = () => {
    const trimmed = memoText.trim();
    if (!trimmed) return;
    playSound('pop');
    const tags = memoTagInput
      .split(/[,，\s#]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    contentStore.saveMemo({
      content: trimmed,
      category: memoCategory,
      tags: tags.length ? tags : [memoCategory],
    });
    setMemos(contentStore.getMemos());
    setMemoText('');
    setMemoTagInput('');
  };

  const handleSaveDraftArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftBody.trim()) return;
    playSound('chime');
    const today = new Date().toISOString().slice(0, 10);
    const tags = draftTags
      .split(/[,，]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    contentStore.saveDraftArticle({
      title: draftTitle.trim(),
      summary: draftSummary.trim() || draftBody.slice(0, 90).replace(/[#*`>\n]/g, ' '),
      date: today,
      category: draftCategory.trim() || '随笔',
      tags: tags.length ? tags : ['草稿'],
      content: draftBody,
      readingMinutes: estimateReadingMinutes(draftBody),
      thumbVariant: 'blocks',
    });
    setDraftArticles(contentStore.getDraftArticles());
    setDraftModalOpen(false);
    setDraftTitle('');
    setDraftSummary('');
  };

  return (
    <div>
      <PageBanner
        title="写作与随手记"
        subtitle="长文沉淀深度思考，随手记捕捉瞬间灵感；两套旧博客经验也已完整归档于此。"
        badge={`${allArticles.length} 篇 · ${memos.length} 记`}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setDraftModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--gray-12)] text-[var(--gray-1)] text-[12.5px] font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus size={14} weight="bold" aria-hidden="true" />
            <span>写篇新文章</span>
          </button>
        }
      />

      {/* Tab Navigation Bar */}
      <div
        role="tablist"
        aria-label="写作板块切换"
        className="flex items-center gap-1.5 p-1 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] mb-8 w-fit"
      >
        {[
          { id: 'articles' as WritingTab, label: '长文博客', icon: <PenNib size={14} />, count: allArticles.length },
          { id: 'memos' as WritingTab, label: '随手记', icon: <NotePencil size={14} />, count: memos.length },
          { id: 'archive' as WritingTab, label: '旧站归档', icon: <Archive size={14} />, count: LEGACY_SITES.length },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--gray-1)] text-[var(--gray-12)] shadow-xs border border-[var(--gray-4)]'
                  : 'text-[var(--gray-8)] hover:text-[var(--gray-12)]'
              }`}
            >
              <span className={active ? 'text-[var(--signal)]' : ''}>{tab.icon}</span>
              <span>{tab.label}</span>
              <span className="font-mono-tabular text-[11px] text-[var(--gray-7)]">{tab.count}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ARTICLES (cali.so signature year-grouped layout with giant watermark numeral) */}
      {activeTab === 'articles' && (
        <div className="space-y-8">
          {/* Search & Tag Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-56 shrink-0">
              <MagnifyingGlass
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gray-7)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={articleQuery}
                onChange={(e) => setArticleQuery(e.target.value)}
                placeholder="筛选标题、标签..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[13px] text-[var(--gray-12)] placeholder:text-[var(--gray-7)] focus:outline-none focus:border-[var(--signal)]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {topTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    playSound('tick');
                    setSelectedTag(tag);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11.5px] font-mono transition-colors cursor-pointer ${
                    selectedTag === tag
                      ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                      : 'border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)] hover:text-[var(--gray-12)]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {groupedByYear.length === 0 ? (
            <div className="py-16 text-center text-[13.5px] text-[var(--gray-8)] border border-dashed border-[var(--gray-4)] rounded-xl">
              没有找到匹配的文章。
            </div>
          ) : (
            <div className="space-y-12">
              {groupedByYear.map(([year, list]) => (
                <section key={year} className="relative">
                  {/* Giant Faint Two-Digit Year Watermark (cali.so signature) */}
                  <div className="flex items-end justify-between mb-4 pb-2 hairline-dashed-b relative">
                    <span className="font-mono-tabular text-[13px] font-semibold text-[var(--gray-9)]">
                      {year}
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none font-mono-tabular text-[56px] sm:text-[72px] font-bold leading-none tracking-tighter text-[var(--gray-3)] -mb-3"
                    >
                      {year.slice(2)}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {list.map((article) => (
                      <div
                        key={article.id}
                        className="group flex items-center gap-3 py-2 px-2 -mx-2 rounded-xl hover:bg-[var(--surface-1)] transition-colors"
                      >
                        <Link
                          to={`/writing/${article.slug}`}
                          onClick={() => playSound('tick')}
                          className="flex-1 min-w-0 flex items-center gap-3"
                        >
                          <ArticleThumbnail variant={article.thumbVariant} className="w-9 h-9" />
                          <div className="min-w-0 flex-1 flex items-center gap-2">
                            <span className="text-[14.5px] font-medium text-[var(--gray-12)] group-hover:text-[var(--signal)] transition-colors truncate">
                              {article.title}
                            </span>
                            {article.isArchive && (
                              <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-mono border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)]">
                                旧站复盘
                              </span>
                            )}
                            {article.isLocalDraft && (
                              <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-mono border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                                本地草稿
                              </span>
                            )}
                            {article.isMock && (
                              <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-mono border border-[var(--signal-border)] bg-[var(--signal-soft)] text-[var(--signal)]">
                                Mock
                              </span>
                            )}
                          </div>
                          <span
                            aria-hidden="true"
                            className="hidden sm:block flex-1 min-w-6 h-3 dotted-leader opacity-70"
                          />
                          <span className="font-mono-tabular text-[12px] text-[var(--gray-7)] shrink-0">
                            {article.date.slice(5).replace('-', '/')}
                          </span>
                        </Link>
                        {article.isLocalDraft && (
                          <button
                            type="button"
                            aria-label="删除本地草稿"
                            onClick={() => {
                              playSound('click');
                              setDraftArticles(contentStore.deleteDraftArticle(article.id));
                            }}
                            className="p-1.5 rounded-lg text-[var(--gray-7)] hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <Trash size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: QUICK MEMOS (随手写 / 随手记录) */}
      {activeTab === 'memos' && (
        <div className="space-y-6">
          {/* Instant Memo Composer */}
          <div className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {MEMO_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      playSound('tick');
                      setMemoCategory(cat);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                      memoCategory === cat
                        ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                        : 'bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-8)] hover:text-[var(--gray-12)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <span className="hidden sm:inline font-mono text-[10.5px] text-[var(--gray-7)]">
                LOCAL ADAPTER · 预留后端接口
              </span>
            </div>

            <textarea
              rows={3}
              value={memoText}
              onChange={(e) => setMemoText(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handlePublishMemo();
                }
              }}
              placeholder="此刻在想什么、踩了什么坑、刚发现什么好玩的东西？支持 Markdown，⌘/Ctrl + Enter 立即记下..."
              className="w-full resize-y rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] p-3 text-[13.5px] leading-relaxed text-[var(--gray-12)] placeholder:text-[var(--gray-7)] focus:outline-none focus:border-[var(--signal)]"
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <input
                type="text"
                value={memoTagInput}
                onChange={(e) => setMemoTagInput(e.target.value)}
                placeholder="标签（空格或逗号分隔，如 React 灵感）"
                className="flex-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] px-3 py-1.5 text-[12.5px] text-[var(--gray-12)] placeholder:text-[var(--gray-7)] focus:outline-none focus:border-[var(--signal)]"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    downloadTextFile(
                      `mmxdev-memos-${new Date().toISOString().slice(0, 10)}.md`,
                      exportMemosToMarkdown(memos)
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[12px] text-[var(--gray-10)] hover:border-[var(--gray-6)] transition-colors cursor-pointer"
                >
                  <DownloadSimple size={14} aria-hidden="true" />
                  <span>导出 MD</span>
                </button>
                <button
                  type="button"
                  disabled={!memoText.trim()}
                  onClick={handlePublishMemo}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--signal)] text-white disabled:opacity-40 text-[12.5px] font-medium hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <PaperPlaneTilt size={14} weight="fill" aria-hidden="true" />
                  <span>随手发布</span>
                </button>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['全部', ...MEMO_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playSound('tick');
                    setMemoFilter(cat);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                    memoFilter === cat
                      ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                      : 'border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative sm:w-56">
              <MagnifyingGlass
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gray-7)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={memoSearch}
                onChange={(e) => setMemoSearch(e.target.value)}
                placeholder="检索随手记..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[12.5px] text-[var(--gray-12)] placeholder:text-[var(--gray-7)] focus:outline-none focus:border-[var(--signal)]"
              />
            </div>
          </div>

          {/* Memos Timeline */}
          <div className="space-y-3.5">
            {filteredMemos.map((memo) => {
              const isEditing = editingMemoId === memo.id;
              return (
                <article
                  key={memo.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    memo.pinned
                      ? 'border-[var(--signal-border)] bg-[var(--surface-1)]'
                      : 'border-[var(--gray-4)] bg-[var(--gray-1)] hover:border-[var(--gray-5)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-10)]">
                        {memo.category}
                      </span>
                      {memo.pinned && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--signal-soft)] text-[var(--signal)]">
                          置顶
                        </span>
                      )}
                      {memo.isMock && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono text-[var(--gray-7)] border border-[var(--gray-4)]">
                          Mock 示例
                        </span>
                      )}
                      <time className="font-mono-tabular text-[11.5px] text-[var(--gray-7)]">
                        {new Date(memo.createdAt).toLocaleString('zh-CN', {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </time>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={memo.pinned ? '取消置顶' : '置顶该条随手记'}
                        onClick={() => {
                          playSound('tick');
                          setMemos(contentStore.updateMemo(memo.id, { pinned: !memo.pinned }));
                        }}
                        className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                          memo.pinned
                            ? 'text-[var(--signal)] bg-[var(--signal-soft)]'
                            : 'text-[var(--gray-7)] hover:text-[var(--gray-12)]'
                        }`}
                      >
                        <PushPin size={14} weight={memo.pinned ? 'fill' : 'regular'} />
                      </button>
                      <button
                        type="button"
                        aria-label="编辑随手记"
                        onClick={() => {
                          playSound('tick');
                          if (isEditing) {
                            setEditingMemoId(null);
                          } else {
                            setEditingMemoId(memo.id);
                            setEditingMemoText(memo.content);
                          }
                        }}
                        className="p-1.5 rounded-md text-[var(--gray-7)] hover:text-[var(--gray-12)] transition-colors cursor-pointer"
                      >
                        <PenNib size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="删除随手记"
                        onClick={() => {
                          playSound('click');
                          setMemos(contentStore.deleteMemo(memo.id));
                        }}
                        className="p-1.5 rounded-md text-[var(--gray-7)] hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={editingMemoText}
                        onChange={(e) => setEditingMemoText(e.target.value)}
                        className="w-full rounded-lg border border-[var(--signal)] bg-[var(--gray-1)] p-2.5 text-[13.5px] text-[var(--gray-12)] focus:outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingMemoId(null)}
                          className="px-3 py-1 rounded-md border border-[var(--gray-4)] text-[12px] text-[var(--gray-9)] cursor-pointer"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSound('pop');
                            setMemos(
                              contentStore.updateMemo(memo.id, {
                                content: editingMemoText.trim() || memo.content,
                              })
                            );
                            setEditingMemoId(null);
                          }}
                          className="px-3 py-1 rounded-md bg-[var(--gray-12)] text-[var(--gray-1)] text-[12px] cursor-pointer"
                        >
                          保存修改
                        </button>
                      </div>
                    </div>
                  ) : (
                    <SafeMarkdown markdown={memo.content} className="text-[14px] [&>p:last-child]:mb-0" />
                  )}

                  {memo.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {memo.tags.map((t) => (
                        <span
                          key={t}
                          className="font-mono text-[11px] text-[var(--gray-7)]"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: LEGACY ARCHIVE (Hexo + VuePress preserved as experience notes) */}
      {activeTab === 'archive' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-dashed border-[var(--gray-5)] bg-[var(--surface-1)] p-4 text-[13px] text-[var(--gray-9)] leading-relaxed">
            这两套早期静态站承载了 2024–2025 年间持续输出的宝贵实践，原 GitHub 仓库与线上站点均完整保留不删除，并整理成了两篇站内复盘笔记。
          </div>

          <div className="grid grid-cols-1 gap-4">
            {LEGACY_SITES.map((site) => (
              <div
                key={site.id}
                className="calibration-frame rounded-2xl border border-[var(--gray-4)] bg-[var(--gray-1)] p-5 sm:p-6 space-y-3"
              >
                <span className="calibration-corners" aria-hidden="true" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[16px] font-semibold text-[var(--gray-12)]">{site.name}</h3>
                    <div className="font-mono text-[11.5px] text-[var(--gray-7)] mt-0.5">
                      {site.stack} · {site.metrics}
                    </div>
                  </div>
                  <Link
                    to={`/writing/${site.noteSlug}`}
                    onClick={() => playSound('click')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--gray-12)] text-[var(--gray-1)] text-[12px] font-medium hover:opacity-90 w-fit"
                  >
                    <span>阅读复盘笔记</span>
                  </Link>
                </div>
                <p className="text-[13.5px] text-[var(--gray-9)] leading-relaxed">{site.summary}</p>
                <div className="flex flex-wrap gap-4 pt-1 font-mono text-[12px]">
                  <a
                    href={site.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--signal)] hover:underline"
                  >
                    <span>访问线上站点</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                  <a
                    href={site.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--gray-9)] hover:text-[var(--gray-12)]"
                  >
                    <span>GitHub 仓库</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Article Draft Dialog */}
      <NativeDialog
        open={draftModalOpen}
        onClose={() => setDraftModalOpen(false)}
        ariaLabel="新建文章草稿"
        className="w-full max-w-2xl"
      >
        <form onSubmit={handleSaveDraftArticle} className="p-5 sm:p-6 space-y-4 max-h-[85dvh] overflow-y-auto">
          <div className="pr-8">
            <h2 className="text-[17px] font-semibold text-[var(--gray-12)]">新建文章（前端本地草稿）</h2>
            <p className="text-[12px] text-[var(--gray-8)] mt-0.5">
              支持 Markdown 实时预览，保存后立即可在文章列表阅读，并支持导出 `.md` 文件。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="文章标题 *"
              className="sm:col-span-2 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-3 py-2 text-[13.5px] text-[var(--gray-12)] focus:outline-none focus:border-[var(--signal)]"
            />
            <input
              type="text"
              value={draftCategory}
              onChange={(e) => setDraftCategory(e.target.value)}
              placeholder="分类（如 前端工程）"
              className="rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-3 py-2 text-[13.5px] text-[var(--gray-12)] focus:outline-none focus:border-[var(--signal)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={draftSummary}
              onChange={(e) => setDraftSummary(e.target.value)}
              placeholder="一句话摘要（选填）"
              className="rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-3 py-2 text-[13px] text-[var(--gray-12)] focus:outline-none focus:border-[var(--signal)]"
            />
            <input
              type="text"
              value={draftTags}
              onChange={(e) => setDraftTags(e.target.value)}
              placeholder="标签（逗号分隔）"
              className="rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-3 py-2 text-[13px] text-[var(--gray-12)] focus:outline-none focus:border-[var(--signal)]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[12px] font-medium text-[var(--gray-8)]">Markdown 正文</span>
              <button
                type="button"
                onClick={() => {
                  playSound('tick');
                  setDraftPreview((v) => !v);
                }}
                className="text-[12px] font-mono text-[var(--signal)] hover:underline cursor-pointer"
              >
                {draftPreview ? '返回编辑' : '预览渲染'}
              </button>
            </div>
            {draftPreview ? (
              <div className="min-h-[220px] max-h-[300px] overflow-y-auto rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-4">
                <SafeMarkdown markdown={draftBody} />
              </div>
            ) : (
              <textarea
                rows={9}
                required
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                className="w-full rounded-xl border border-[var(--gray-4)] bg-[var(--gray-2)] p-3 font-mono text-[12.5px] leading-relaxed text-[var(--gray-12)] focus:outline-none focus:border-[var(--signal)]"
              />
            )}
          </div>

          <div className="flex items-center justify-between pt-2 hairline-dashed-t">
            <button
              type="button"
              onClick={() => {
                if (!draftTitle.trim()) return;
                downloadTextFile(
                  `${draftTitle.trim()}.md`,
                  `---\ntitle: ${draftTitle.trim()}\ndate: ${new Date().toISOString().slice(0, 10)}\ncategory: ${draftCategory}\n---\n\n${draftBody}`
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--gray-4)] text-[12px] text-[var(--gray-9)] hover:text-[var(--gray-12)] cursor-pointer"
            >
              <DownloadSimple size={14} />
              <span>导出 .md</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDraftModalOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-[var(--gray-4)] text-[12.5px] text-[var(--gray-9)] cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[var(--signal)] text-white text-[12.5px] font-medium hover:opacity-90 cursor-pointer"
              >
                发布到本地列表
              </button>
            </div>
          </div>
        </form>
      </NativeDialog>
    </div>
  );
};

export default Writing;
