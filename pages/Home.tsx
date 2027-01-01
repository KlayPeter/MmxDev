import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  PaperPlaneTilt,
  Sparkle,
} from '@phosphor-icons/react';
import { HalftonePortrait } from '../components/HalftonePortrait';
import { CrosshairDivider } from '../components/ArchitecturalFrame';
import { SectionHeader } from '../components/SectionHeader';
import { ArticleThumbnail } from '../components/ArticleThumbnail';
import { NowSpinningShelf } from '../components/NowSpinningShelf';
import { Bookshelf3D } from '../components/Bookshelf3D';
import { Reveal } from '../components/Reveal';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { useToast } from '../context/ToastContext';
import { BUILTIN_ARTICLES } from '../data/articles';
import { PROJECTS } from '../data/projects';
import { MOCK_MEDIA_PHOTOS } from '../data/media';
import { EXPERIENCES, PROFILE_META } from '../data/experience';
import { AI_SKILLS } from '../data/aiSkills';
import { contentStore } from '../services/contentStore';
import { playSound } from '../utils/sound';
import { MediaPhoto, Memo } from '../types';

function formatShortDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[0].slice(2)}/${parts[1]}/${parts[2]}`;
}

/**
 * Bespoke micro-visual preview tiles inspired by cali.so's iconic stacked-paper & tactile cards.
 */
const WritingMicroPreview: React.FC = () => (
  <div aria-hidden="true" className="relative w-16 h-14 flex items-center justify-center">
    {/* Back sheet */}
    <span className="absolute w-11 h-12 rounded-md border border-[var(--gray-4)] bg-[var(--gray-2)] -rotate-8 -translate-x-2 translate-y-0.5 transition-transform duration-300 group-hover:-rotate-12 group-hover:-translate-x-3" />
    {/* Middle sheet */}
    <span className="absolute w-11 h-12 rounded-md border border-[var(--gray-4)] bg-[var(--surface-1)] rotate-6 translate-x-2 translate-y-0.5 transition-transform duration-300 group-hover:rotate-12 group-hover:translate-x-3" />
    {/* Top ruled sheet with signal bookmark */}
    <span className="relative z-10 w-11 h-12 rounded-md border border-[var(--gray-5)] bg-[var(--gray-1)] shadow-xs p-2 flex flex-col justify-between transition-transform duration-300 group-hover:-translate-y-1">
      <span className="flex items-center justify-between">
        <span className="w-4 h-1 rounded-full bg-[var(--gray-11)]" />
        <span className="w-1.5 h-1.5 rounded-[1px] bg-[var(--signal)]" />
      </span>
      <span className="space-y-1">
        <span className="block w-full h-[2px] rounded-full bg-[var(--gray-4)]" />
        <span className="block w-5/6 h-[2px] rounded-full bg-[var(--gray-4)]" />
        <span className="block w-3/5 h-[2px] rounded-full bg-[var(--gray-4)]" />
      </span>
    </span>
  </div>
);

const MediaMicroPreview: React.FC<{ photos: MediaPhoto[] }> = ({ photos }) => {
  const trio = photos.slice(0, 3);
  return (
    <div aria-hidden="true" className="relative w-16 h-14 flex items-center justify-center">
      {trio[0] && (
        <span className="absolute w-10 h-11 rounded-[5px] border-2 border-[var(--gray-1)] shadow-sm overflow-hidden -rotate-10 -translate-x-3 translate-y-1 transition-transform duration-300 group-hover:-rotate-16 group-hover:-translate-x-4">
          <img src={trio[0].imageUrl} alt="" loading="lazy" className="w-full h-full object-cover" />
        </span>
      )}
      {trio[2] && (
        <span className="absolute w-10 h-11 rounded-[5px] border-2 border-[var(--gray-1)] shadow-sm overflow-hidden rotate-10 translate-x-3 translate-y-1 transition-transform duration-300 group-hover:rotate-16 group-hover:translate-x-4">
          <img src={trio[2].imageUrl} alt="" loading="lazy" className="w-full h-full object-cover" />
        </span>
      )}
      {trio[1] && (
        <span className="relative z-10 w-10 h-12 rounded-[5px] border-2 border-[var(--gray-1)] ring-1 ring-[var(--gray-4)] shadow-md overflow-hidden transition-transform duration-300 group-hover:-translate-y-1">
          <img src={trio[1].imageUrl} alt="" loading="lazy" className="w-full h-full object-cover" />
        </span>
      )}
    </div>
  );
};

const ProjectsMicroPreview: React.FC = () => (
  <div aria-hidden="true" className="relative w-16 h-14 flex items-center justify-center">
    <div className="w-14 h-11 rounded-lg border border-[var(--gray-5)] bg-[var(--gray-1)] shadow-xs overflow-hidden transition-transform duration-300 group-hover:-translate-y-1">
      <div className="h-3 px-1.5 flex items-center gap-1 border-b border-[var(--gray-4)] bg-[var(--gray-2)]">
        <span className="w-1 h-1 rounded-full bg-[var(--signal)]" />
        <span className="w-1 h-1 rounded-full bg-[var(--gray-5)]" />
        <span className="w-1 h-1 rounded-full bg-[var(--gray-5)]" />
      </div>
      <div className="p-1.5 grid grid-cols-3 gap-1 h-8">
        <span className="col-span-2 rounded-[3px] bg-[var(--gray-3)] border border-[var(--gray-4)]" />
        <span className="rounded-[3px] bg-[var(--signal-soft)] border border-[var(--signal-border)] transition-colors group-hover:bg-[var(--signal)]" />
      </div>
    </div>
  </div>
);

const LabMicroPreview: React.FC = () => (
  <div aria-hidden="true" className="relative w-16 h-14 flex items-center justify-center">
    <svg
      viewBox="0 0 56 56"
      className="w-12 h-12 text-[var(--gray-10)] group-hover:text-[var(--signal)] transition-colors duration-300"
      fill="none"
    >
      <circle
        cx="28"
        cy="28"
        r="21"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeDasharray="3 3"
        opacity="0.4"
        className="origin-center animate-[spin_18s_linear_infinite]"
      />
      <polygon
        points="28,9 44,28 28,47 12,28"
        stroke="currentColor"
        strokeWidth="1.25"
        className="origin-center transition-transform duration-500 group-hover:rotate-45"
      />
      <polygon
        points="28,17 37,28 28,39 19,28"
        stroke="var(--signal)"
        strokeWidth="1.15"
        fill="var(--signal-soft)"
      />
      <circle cx="28" cy="28" r="2.2" fill="var(--signal)" />
    </svg>
  </div>
);

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [memos, setMemos] = useState<Memo[]>(() => contentStore.getMemos());
  const [quickMemo, setQuickMemo] = useState('');
  const [homeWritingMode, setHomeWritingMode] = useState<'blog' | 'life'>('blog');
  const [draftArticles] = useState(() => contentStore.getDraftArticles());
  const [userPhotos] = useState(() => contentStore.getUserPhotos());

  const allArticles = [...draftArticles, ...BUILTIN_ARTICLES].sort((a, b) =>
    a.date < b.date ? 1 : -1
  );
  const techBlogs = allArticles.filter((a) => (a.section ?? 'blog') === 'blog');
  const lifeEssays = allArticles.filter((a) => a.section === 'life');
  const displayedArticles = homeWritingMode === 'blog' ? techBlogs : lifeEssays;
  const allPhotos = [...userPhotos, ...MOCK_MEDIA_PHOTOS];

  const handleQuickMemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = quickMemo.trim();
    if (!text) return;
    playSound('pop');
    contentStore.saveMemo({
      content: text,
      category: '灵感',
      tags: ['随手记'],
    });
    setMemos(contentStore.getMemos());
    setQuickMemo('');
    showToast({
      text: '已存入随手记',
      tone: 'success',
      actionLabel: '去查看 →',
      onAction: () => navigate('/writing?tab=memos'),
    });
  };

  const summaryTiles = [
    {
      to: '/writing',
      title: '写作',
      metric: `${techBlogs.length} 博客 · ${lifeEssays.length} 随笔`,
      preview: <WritingMicroPreview />,
    },
    {
      to: '/media',
      title: '影像',
      metric: `${allPhotos.length} 帧瞬间`,
      preview: <MediaMicroPreview photos={allPhotos} />,
    },
    {
      to: '/projects',
      title: '项目',
      metric: `${PROJECTS.length} 个作品`,
      preview: <ProjectsMicroPreview />,
    },
    {
      to: '/lab',
      title: '实验室',
      metric: '5 个互动玩具',
      preview: <LabMicroPreview />,
    },
  ];

  return (
    <div className="pt-8 sm:pt-12 space-y-14">
      {/* 1. Hero Section */}
      <Reveal delay={0}>
        <section className="flex flex-col-reverse sm:flex-row items-center sm:items-start justify-between gap-8 sm:gap-10">
          <div className="flex-1 space-y-4 text-[14.5px] leading-[1.8] text-[var(--gray-10)]">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-[22px] sm:text-[25px] font-semibold tracking-[-0.025em] text-[var(--gray-12)] flex items-center gap-2">
                <span>{PROFILE_META.name}</span>
                <span className="font-mono text-[13px] font-normal text-[var(--gray-8)]">
                  / {PROFILE_META.handle}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-grid grid-cols-2 gap-[2px] w-2.5 h-2.5 ml-0.5"
                >
                  <span className="bg-[var(--signal)] rounded-[1px]" />
                  <span className="bg-[var(--gray-4)] rounded-[1px]" />
                  <span className="bg-[var(--gray-4)] rounded-[1px]" />
                  <span className="bg-[var(--gray-11)] rounded-[1px]" />
                </span>
              </h1>
            </div>

            <p>
              我是麦旻轩（KlayPeter），2026 应届软件工程毕业生，一名专注于
              <strong className="font-semibold text-[var(--gray-12)]">前端工程</strong>
              与
              <strong className="font-semibold text-[var(--gray-12)]"> AI 应用开发</strong>
              的全栈实践者，喜欢把交互细节打磨到刚刚好。
            </p>

            <p>
              这里是我重新搭建的数字大本营：聚合了我的{' '}
              <Link
                to="/projects"
                onClick={() => playSound('tick')}
                className="text-[var(--gray-12)] underline decoration-[var(--gray-5)] underline-offset-4 hover:decoration-[var(--signal)] transition-colors"
              >
                作品集
              </Link>
              、随时可写的{' '}
              <Link
                to="/writing?tab=memos"
                onClick={() => playSound('tick')}
                className="text-[var(--gray-12)] underline decoration-[var(--gray-5)] underline-offset-4 hover:decoration-[var(--signal)] transition-colors"
              >
                博客与随手记
              </Link>
              、日常{' '}
              <Link
                to="/media"
                onClick={() => playSound('tick')}
                className="text-[var(--gray-12)] underline decoration-[var(--gray-5)] underline-offset-4 hover:decoration-[var(--signal)] transition-colors"
              >
                影像媒体
              </Link>
              ，实时追踪{' '}
              <Link
                to="/radar"
                onClick={() => playSound('tick')}
                className="text-[var(--gray-12)] underline decoration-[var(--gray-5)] underline-offset-4 hover:decoration-[var(--signal)] transition-colors"
              >
                AI 热点雷达 & Skill
              </Link>
              ，以及持续折腾新奇玩意儿的{' '}
              <Link
                to="/lab"
                onClick={() => playSound('tick')}
                className="text-[var(--gray-12)] underline decoration-[var(--gray-5)] underline-offset-4 hover:decoration-[var(--signal)] transition-colors"
              >
                互动实验室
              </Link>
              。
            </p>

            <p className="text-[13.5px] text-[var(--gray-8)]">
              可以在{' '}
              <a
                href={PROFILE_META.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors"
              >
                <span>GitHub</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
              、
              <a
                href="https://klaypeter.github.io/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors"
              >
                <span>旧主博客</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>{' '}
              和{' '}
              <a
                href="https://klaypeter.github.io/learning-share/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors"
              >
                <span>学习知识库</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>{' '}
              找到我，也可以发邮件至{' '}
              <a
                href={`mailto:${PROFILE_META.email}`}
                className="font-mono text-[12.5px] text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors"
              >
                {PROFILE_META.email}
              </a>
              。
            </p>
          </div>

          <div className="shrink-0">
            <HalftonePortrait size={212} />
          </div>
        </section>
      </Reveal>

      {/* 2. Upgraded Architectural Micro-Preview Summary Cards */}
      <Reveal delay={0.07}>
        <section aria-label="站点板块概览">
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--gray-4)] rounded-xl overflow-hidden bg-[var(--gray-1)] divide-x divide-y sm:divide-y-0 divide-[var(--gray-4)]">
            {summaryTiles.map((tile) => (
              <Link
                key={tile.to}
                to={tile.to}
                onClick={() => playSound('click')}
                className="calibration-frame group relative flex flex-col items-center justify-center text-center py-6 px-3 hover:bg-[var(--surface-1)] transition-colors"
              >
                <span className="calibration-corners" aria-hidden="true" />
                <div className="mb-3">{tile.preview}</div>
                <div className="text-[14px] font-semibold text-[var(--gray-12)] group-hover:text-[var(--signal)] transition-colors tracking-tight">
                  {tile.title}
                </div>
                <div className="mt-1 font-mono-tabular text-[11px] text-[var(--gray-8)]">
                  {tile.metric}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      <CrosshairDivider />

      {/* 3. Section 01: Experience & AI Engineering */}
      <Reveal delay={0.12}>
        <section>
          <SectionHeader
            index="01"
            title="经历与实践"
            subtitle="Experience & AI Engineering"
            actionTo="/about"
            actionLabel="完整简历"
          />

          <div className="divide-y divide-dashed divide-[var(--gray-4)]">
            {EXPERIENCES.map((exp) => (
              <div
                key={exp.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-6"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {exp.url ? (
                      <a
                        href={exp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[14.5px] font-semibold text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors"
                      >
                        <span>{exp.org}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-[14.5px] font-semibold text-[var(--gray-12)]">
                        {exp.org}
                      </span>
                    )}
                    {exp.badge && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--signal-soft)] text-[var(--signal)] border border-[var(--signal-border)]">
                        {exp.badge}
                      </span>
                    )}
                  </div>
                  <div className="text-[13px] text-[var(--gray-8)]">{exp.role}</div>
                </div>

                <div className="font-mono-tabular text-[12px] text-[var(--gray-7)] shrink-0">
                  {exp.period}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 hairline-dashed-t">
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--gray-7)]">
                <Sparkle size={12} weight="fill" className="text-[var(--signal)]" aria-hidden="true" />
                <span>AI 工程思考专栏</span>
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {AI_SKILLS.slice(0, 2).map((skill) => (
                <Link
                  key={skill.id}
                  to={`/ai/${skill.id}`}
                  onClick={() => playSound('tick')}
                  className="group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] hover:border-[var(--gray-6)] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[var(--gray-12)] group-hover:text-[var(--signal)] transition-colors truncate">
                      {skill.title}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--gray-7)] truncate mt-0.5">
                      {skill.badges.join(' · ')}
                    </div>
                  </div>
                  <ArrowRight
                    size={14}
                    className="text-[var(--gray-7)] group-hover:text-[var(--signal)] group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <CrosshairDivider />

      {/* 4. Section 02: Writing & Quick Memo Composer */}
      <Reveal delay={0.16}>
        <section>
          <SectionHeader
            index="02"
            title="博客、写作与随手记"
            subtitle="Tech Blog · Life Essays · Memos"
            actionTo={homeWritingMode === 'life' ? '/writing?tab=life' : '/writing'}
            actionLabel="进入写作空间"
          />

          {/* Compact inline spring-sliding switch: 技术博客 vs 生活写作 */}
          <SegmentedTabs
            layoutId="home-writing-switch"
            ariaLabel="切换技术博客或生活写作"
            variant="pills"
            sound="tick"
            className="mb-4"
            value={homeWritingMode}
            onChange={setHomeWritingMode}
            items={[
              { id: 'blog', label: '技术博客', badge: techBlogs.length },
              { id: 'life', label: '生活写作', badge: lifeEssays.length },
            ]}
          />

          <div className="space-y-2.5">
            {displayedArticles.slice(0, 6).map((article) => (
              <Link
                key={article.id}
                to={`/writing/${article.slug}`}
                onClick={() => playSound('tick')}
                className="group flex items-center gap-3 py-1.5 rounded-lg hover:bg-[var(--surface-1)] px-2 -mx-2 transition-colors"
              >
                <ArticleThumbnail variant={article.thumbVariant} className="w-8 h-8" />
                <span className="text-[14px] font-medium text-[var(--gray-12)] group-hover:text-[var(--signal)] transition-colors truncate">
                  {article.title}
                </span>
                {article.isArchive && (
                  <span className="hidden sm:inline-block shrink-0 px-1.5 py-0.5 rounded text-[10px] font-mono border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)]">
                    复盘
                  </span>
                )}
                {article.isMock && (
                  <span className="hidden sm:inline-block shrink-0 px-1.5 py-0.5 rounded text-[10px] font-mono border border-[var(--signal-border)] bg-[var(--signal-soft)] text-[var(--signal)]">
                    Mock
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className="flex-1 min-w-6 h-3 dotted-leader opacity-75"
                />
                <span className="font-mono-tabular text-[12px] text-[var(--gray-7)] shrink-0">
                  {formatShortDate(article.date)}
                </span>
              </Link>
            ))}
          </div>

          {/* Inline Quick Memo Box */}
          <div className="mt-6 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-3.5 sm:p-4 space-y-3">
            <form onSubmit={handleQuickMemoSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={quickMemo}
                onChange={(e) => setQuickMemo(e.target.value)}
                placeholder="随手记一条灵感、踩坑或当下心情...（支持 Markdown，回车即存）"
                className="flex-1 bg-[var(--gray-1)] border border-[var(--gray-4)] focus:border-[var(--signal)] rounded-lg px-3 py-2 text-[13px] text-[var(--gray-12)] placeholder:text-[var(--gray-7)] focus:outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={!quickMemo.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--gray-12)] text-[var(--gray-1)] disabled:opacity-40 text-[12px] font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0"
              >
                <PaperPlaneTilt size={14} weight="fill" aria-hidden="true" />
                <span>记录</span>
              </button>
            </form>

            <div className="space-y-2">
              {memos.slice(0, 2).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    playSound('tick');
                    navigate('/writing?tab=memos');
                  }}
                  className="w-full text-left flex items-start justify-between gap-3 px-2.5 py-2 rounded-lg hover:bg-[var(--gray-2)] transition-colors cursor-pointer"
                >
                  <div className="text-[12.5px] text-[var(--gray-10)] line-clamp-1">
                    <span className="font-mono text-[10.5px] text-[var(--signal)] mr-2">
                      [{m.category}]
                    </span>
                    {m.content.replace(/[*`#]/g, '')}
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[var(--gray-7)] shrink-0">
                    {new Date(m.createdAt).toLocaleDateString('zh-CN', {
                      month: '2-digit',
                      day: '2-digit',
                    })}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <CrosshairDivider />

      {/* 5. Section 03: Media Preview & Playable Vinyl Shelf */}
      <Reveal delay={0.2}>
        <section className="space-y-6">
          <SectionHeader
            index="03"
            title="影像与循环播放中"
            subtitle="Media Moments & Ambient Vinyl"
            actionTo="/media"
            actionLabel="进入影像画廊"
          />

          <div className="grid grid-cols-3 gap-3">
            {allPhotos.slice(0, 3).map((photo) => (
              <Link
                key={photo.id}
                to="/media"
                onClick={() => playSound('tick')}
                className="calibration-frame group relative aspect-[4/3] rounded-xl overflow-hidden border border-[var(--gray-4)] bg-[var(--gray-2)]"
              >
                <span className="calibration-corners" aria-hidden="true" />
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/70 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="text-[11px] font-medium text-white truncate">{photo.title}</div>
                  <div className="font-mono text-[9.5px] text-white/75 truncate">{photo.location}</div>
                </div>
              </Link>
            ))}
          </div>

          <NowSpinningShelf />
        </section>
      </Reveal>

      <CrosshairDivider />

      {/* 6. Section 04: True CSS 3D Bookshelf */}
      <Reveal delay={0.24}>
        <section>
          <SectionHeader
            index="04"
            title="珍藏书架"
            subtitle="3D Selected Reading · 点击书脊 3D 翻开"
            actionTo="/lab"
            actionLabel="去实验室逛逛"
          />
          <Bookshelf3D />
        </section>
      </Reveal>
    </div>
  );
};

export default Home;
