import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Aperture,
  ArrowRight,
  ArrowUpRight,
  Cube,
  Flask,
  PaperPlaneTilt,
  PenNib,
  Sparkle,
} from '@phosphor-icons/react';
import { HalftonePortrait } from '../components/HalftonePortrait';
import { CrosshairDivider } from '../components/ArchitecturalFrame';
import { SectionHeader } from '../components/SectionHeader';
import { ArticleThumbnail } from '../components/ArticleThumbnail';
import { NowSpinningShelf } from '../components/NowSpinningShelf';
import { Bookshelf3D } from '../components/Bookshelf3D';
import { BUILTIN_ARTICLES } from '../data/articles';
import { PROJECTS } from '../data/projects';
import { MOCK_MEDIA_PHOTOS } from '../data/media';
import { EXPERIENCES, PROFILE_META } from '../data/experience';
import { AI_SKILLS } from '../data/aiSkills';
import { contentStore } from '../services/contentStore';
import { playSound } from '../utils/sound';
import { Memo } from '../types';

function formatShortDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[0].slice(2)}/${parts[1]}/${parts[2]}`;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [memos, setMemos] = useState<Memo[]>(() => contentStore.getMemos());
  const [quickMemo, setQuickMemo] = useState('');
  const [draftArticles] = useState(() => contentStore.getDraftArticles());
  const [userPhotos] = useState(() => contentStore.getUserPhotos());

  const allArticles = [...draftArticles, ...BUILTIN_ARTICLES];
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
  };

  const summaryTiles = [
    {
      to: '/writing',
      title: '写作',
      metric: `${allArticles.length} 篇文章 · ${memos.length} 随手记`,
      icon: <PenNib size={24} weight="duotone" aria-hidden="true" />,
    },
    {
      to: '/media',
      title: '影像',
      metric: `${allPhotos.length} 帧瞬间`,
      icon: <Aperture size={24} weight="duotone" aria-hidden="true" />,
    },
    {
      to: '/projects',
      title: '项目',
      metric: `${PROJECTS.length} 个作品`,
      icon: <Cube size={24} weight="duotone" aria-hidden="true" />,
    },
    {
      to: '/lab',
      title: '实验室',
      metric: '3 个互动玩具',
      icon: <Flask size={24} weight="duotone" aria-hidden="true" />,
    },
  ];

  return (
    <div className="pt-8 sm:pt-12 space-y-14">
      {/* 1. Hero Section (cali.so signature 2-col layout + interactive Halftone Portrait) */}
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

        {/* Right: Signature Interactive Halftone Dot-Matrix Portrait */}
        <div className="shrink-0">
          <HalftonePortrait size={212} />
        </div>
      </section>

      {/* 2. Architectural Summary Cards Row (cali.so 3-col upgraded to 4-col with Lab) */}
      <section aria-label="站点板块概览">
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--gray-4)] rounded-xl overflow-hidden bg-[var(--gray-1)] divide-x divide-y sm:divide-y-0 divide-[var(--gray-4)]">
          {summaryTiles.map((tile) => (
            <Link
              key={tile.to}
              to={tile.to}
              onClick={() => playSound('click')}
              className="calibration-frame group relative flex flex-col items-center justify-center text-center py-7 px-4 hover:bg-[var(--surface-1)] transition-colors"
            >
              <span className="calibration-corners" aria-hidden="true" />
              <div className="w-12 h-12 rounded-xl border border-[var(--gray-4)] bg-[var(--gray-2)] flex items-center justify-center text-[var(--gray-10)] group-hover:text-[var(--signal)] group-hover:border-[var(--signal-border)] transition-colors mb-3.5 shadow-xs">
                {tile.icon}
              </div>
              <div className="text-[14px] font-semibold text-[var(--gray-12)] tracking-tight">
                {tile.title}
              </div>
              <div className="mt-1 font-mono-tabular text-[11px] text-[var(--gray-8)]">
                {tile.metric}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <CrosshairDivider />

      {/* 3. Section 01: Experience & AI Engineering */}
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

        {/* Compact AI Skills Strip preserving all real AI essays */}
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

      <CrosshairDivider />

      {/* 4. Section 02: Writing & Quick Memo Composer */}
      <section>
        <SectionHeader
          index="02"
          title="写作与随手记"
          subtitle="Articles & Quick Memos"
          actionTo="/writing"
          actionLabel="全部文章与手记"
        />

        {/* Top 5 Articles with halftone square thumb + dotted horizontal leader + YY/MM/DD */}
        <div className="space-y-2.5">
          {allArticles.slice(0, 5).map((article) => (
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
                  归档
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

        {/* Inline Quick Memo Box (随手写、随手记录 right on Homepage!) */}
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

          {/* Latest 2 Memos Preview */}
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

      <CrosshairDivider />

      {/* 5. Section 03: Media Preview & Now Spinning Vinyl Shelf */}
      <section className="space-y-6">
        <SectionHeader
          index="03"
          title="影像与循环播放中"
          subtitle="Media Moments & Vinyl Shelf"
          actionTo="/media"
          actionLabel="进入影像画廊"
        />

        {/* 3-Photo Preview Strip with Calibration Viewfinder Corners */}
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

      <CrosshairDivider />

      {/* 6. Section 04: 3D Bookshelf */}
      <section>
        <SectionHeader
          index="04"
          title="珍藏书架"
          subtitle="Selected Reading · 点击书脊展开"
          actionTo="/lab"
          actionLabel="去实验室逛逛"
        />
        <Bookshelf3D />
      </section>
    </div>
  );
};

export default Home;
