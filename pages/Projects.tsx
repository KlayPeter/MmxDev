import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Sparkle } from '@phosphor-icons/react';
import { PageBanner } from '../components/PageBanner';
import { ProjectIcon } from '../components/ProjectIcon';
import { CrosshairDivider } from '../components/ArchitecturalFrame';
import { SectionHeader } from '../components/SectionHeader';
import { PROJECTS } from '../data/projects';
import { AI_SKILLS } from '../data/aiSkills';
import { playSound } from '../utils/sound';

const Projects: React.FC = () => {
  const [filter, setFilter] = useState<'全部' | 'AI' | 'Web'>('全部');

  const filteredProjects =
    filter === '全部' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <div>
      <PageBanner
        title="项目作品"
        subtitle="从真实痛点出发的独立产品、全栈工程与开源协作。每一项都附有完整的 STAR 架构复盘。"
        badge={`${PROJECTS.length} 个项目`}
        blueprint
      />

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 mb-6">
        {(['全部', 'AI', 'Web'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              playSound('tick');
              setFilter(cat);
            }}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
              filter === cat
                ? 'bg-[var(--gray-12)] text-[var(--gray-1)]'
                : 'border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)] hover:text-[var(--gray-12)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* cali.so-inspired Hairline-Separated Project Rows */}
      <div className="divide-y divide-[var(--gray-4)] border-y border-[var(--gray-4)]">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="group py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-8 hover:bg-[var(--surface-1)] px-3 -mx-3 rounded-xl transition-colors"
          >
            {/* Left: Icon + Title + Domain/Repo */}
            <div className="flex items-start gap-3.5 sm:w-[44%] shrink-0">
              <ProjectIcon kind={project.iconKind} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Link
                    to={`/project/${project.id}`}
                    onClick={() => playSound('click')}
                    className="text-[15px] font-semibold tracking-tight text-[var(--gray-12)] group-hover:text-[var(--signal)] transition-colors"
                  >
                    {project.title}
                  </Link>
                  {project.year && (
                    <span className="font-mono-tabular text-[11px] text-[var(--gray-7)]">
                      · {project.year}
                    </span>
                  )}
                </div>

                {project.domain && (
                  <div className="font-mono text-[11.5px] text-[var(--gray-7)] truncate mt-0.5">
                    {project.domain}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 mt-2">
                  {project.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-8)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Concise Description & Action Links */}
            <div className="flex-1 space-y-2.5">
              <p className="text-[13.5px] leading-relaxed text-[var(--gray-9)]">
                {project.description}
              </p>
              <div className="flex items-center gap-4 text-[12px] font-mono">
                <Link
                  to={`/project/${project.id}`}
                  onClick={() => playSound('click')}
                  className="inline-flex items-center gap-1 text-[var(--gray-12)] hover:text-[var(--signal)] font-medium transition-colors"
                >
                  <span>STAR 深度复盘</span>
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[var(--gray-8)] hover:text-[var(--signal)] transition-colors"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[var(--signal)] hover:underline"
                  >
                    <span>在线体验</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <CrosshairDivider className="my-12" />

      {/* AI Engineering Experience Columns */}
      <section>
        <SectionHeader
          index="AI"
          title="AI 工程经验与认知"
          subtitle="真实使用 AI 工具与 Agent 体系后的沉淀总结"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {AI_SKILLS.map((skill) => (
            <Link
              key={skill.id}
              to={`/ai/${skill.id}`}
              onClick={() => playSound('click')}
              className="calibration-frame group rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] hover:bg-[var(--surface-1)] p-4.5 transition-colors flex flex-col justify-between gap-3"
            >
              <span className="calibration-corners" aria-hidden="true" />
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[var(--signal)]">
                  <Sparkle size={12} weight="fill" aria-hidden="true" />
                  <span>{skill.badges.slice(0, 2).join(' · ')}</span>
                </div>
                <h3 className="text-[15px] font-semibold text-[var(--gray-12)] group-hover:text-[var(--signal)] transition-colors">
                  {skill.title}
                </h3>
                <p className="text-[12.5px] leading-relaxed text-[var(--gray-8)] line-clamp-3">
                  {skill.summary}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 font-mono text-[11.5px] text-[var(--gray-10)] group-hover:text-[var(--signal)]">
                <span>阅读全文</span>
                <ArrowRight size={12} aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Projects;
