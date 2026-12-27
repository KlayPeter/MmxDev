import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle, GithubLogo, Globe } from '@phosphor-icons/react';
import { PROJECTS } from '../data/projects';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { ProjectIcon } from '../components/ProjectIcon';
import { CrosshairDivider } from '../components/ArchitecturalFrame';
import { playSound } from '../utils/sound';

const ProjectDetail: React.FC = () => {
  const { id } = useParams();
  const project = PROJECTS.find((p) => p.id === id);

  if (!project) {
    return (
      <div className="py-24 text-center space-y-4">
        <p className="font-mono text-[12px] text-[var(--gray-7)]">404 · PROJECT NOT FOUND</p>
        <h1 className="text-xl font-semibold text-[var(--gray-12)]">未找到该项目</h1>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-[13px] text-[var(--signal)] hover:underline"
        >
          <ArrowLeft size={14} />
          <span>返回项目列表</span>
        </Link>
      </div>
    );
  }

  const starBlocks = [
    { key: 'S', label: 'Situation · 项目背景', content: project.situation },
    { key: 'T', label: 'Task · 核心目标与挑战', content: project.task },
    { key: 'A', label: 'Action · 架构实现与思考', content: project.action },
    { key: 'R', label: 'Result · 成果与复盘', content: project.result },
  ];

  return (
    <div className="pt-8">
      <Link
        to="/projects"
        onClick={() => playSound('tick')}
        className="inline-flex items-center gap-1.5 text-[13px] text-[var(--gray-8)] hover:text-[var(--gray-12)] transition-colors mb-7"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        <span>返回项目作品</span>
      </Link>

      {/* Project Header */}
      <header className="space-y-4 pb-7 mb-8 hairline-dashed-b">
        <div className="flex items-start gap-4">
          <ProjectIcon kind={project.iconKind} />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--gray-7)]">
              <span>{project.category}</span>
              {project.year && <span>· {project.year}</span>}
              {project.domain && <span>· {project.domain}</span>}
            </div>
            <h1 className="text-2xl sm:text-[30px] font-semibold tracking-[-0.025em] text-[var(--gray-12)] leading-tight">
              {project.title}
            </h1>
          </div>
        </div>

        <p className="text-[14.5px] leading-relaxed text-[var(--gray-9)]">{project.description}</p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--signal)] text-white text-[12.5px] font-medium hover:opacity-90 transition-opacity"
            >
              <Globe size={14} aria-hidden="true" />
              <span>在线演示</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-12)] text-[12.5px] font-medium hover:border-[var(--gray-6)] transition-colors"
            >
              <GithubLogo size={14} aria-hidden="true" />
              <span>{project.githubUrlServer ? '前端源码' : '查看源码'}</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          )}
          {project.githubUrlServer && (
            <a
              href={project.githubUrlServer}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-12)] text-[12.5px] font-medium hover:border-[var(--gray-6)] transition-colors"
            >
              <GithubLogo size={14} aria-hidden="true" />
              <span>后端源码</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </header>

      {/* Cover Image with Calibration Corners */}
      <div className="calibration-frame rounded-2xl overflow-hidden border border-[var(--gray-4)] bg-[var(--gray-2)] mb-10">
        <span className="calibration-corners" aria-hidden="true" />
        <img
          src={project.coverImage}
          alt={project.title}
          className="w-full h-56 sm:h-72 object-cover"
        />
      </div>

      {/* Tech Stack Summary Box */}
      <div className="mb-10 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-4">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--gray-7)] mb-2.5">
          Tech Stack · 技术栈
        </div>
        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[12px] font-mono text-[var(--gray-11)]"
            >
              <CheckCircle size={12} weight="fill" className="text-[var(--signal)]" aria-hidden="true" />
              <span>{tag}</span>
            </span>
          ))}
        </div>
      </div>

      {/* STAR Deep Dive */}
      <div className="space-y-10">
        {starBlocks.map((block, idx) => (
          <React.Fragment key={block.key}>
            <section className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg border border-[var(--signal-border)] bg-[var(--signal-soft)] text-[var(--signal)] font-mono text-[12px] font-semibold flex items-center justify-center">
                  {block.key}
                </span>
                <h2 className="text-[17px] font-semibold tracking-tight text-[var(--gray-12)]">
                  {block.label}
                </h2>
              </div>
              <SafeMarkdown markdown={block.content || ''} />
            </section>
            {idx < starBlocks.length - 1 && <CrosshairDivider />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default ProjectDetail;
