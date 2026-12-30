import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Sparkle } from '@phosphor-icons/react';
import { AI_SKILLS } from '../data/aiSkills';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { ScrollSpyToc } from '../components/ScrollSpyToc';
import { extractTocHeadings } from '../utils/sanitize';
import { playSound } from '../utils/sound';

const AISkillDetail: React.FC = () => {
  const { id } = useParams();
  const [renderTick, setRenderTick] = useState(0);
  const skill = AI_SKILLS.find((s) => s.id === id);
  const headings = useMemo(
    () => (skill ? extractTocHeadings(skill.content) : []),
    [skill]
  );

  if (!skill) {
    return (
      <div className="py-24 text-center space-y-4">
        <p className="font-mono text-[12px] text-[var(--gray-7)]">404 · ENTRY NOT FOUND</p>
        <h1 className="text-xl font-semibold text-[var(--gray-12)]">未找到对应 AI 专栏内容</h1>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-[13px] text-[var(--signal)] hover:underline"
        >
          <ArrowLeft size={14} />
          <span>返回项目与 AI 经验</span>
        </Link>
      </div>
    );
  }

  return (
    <article className="pt-8">
      <Link
        to="/projects"
        onClick={() => playSound('tick')}
        className="inline-flex items-center gap-1.5 text-[13px] text-[var(--gray-8)] hover:text-[var(--gray-12)] transition-colors mb-7"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        <span>返回项目与 AI 专栏</span>
      </Link>

      <header className="space-y-4 pb-7 mb-8 hairline-dashed-b">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--signal-soft)] border border-[var(--signal-border)] text-[var(--signal)] font-mono text-[11px]">
          <Sparkle size={12} weight="fill" aria-hidden="true" />
          <span>AI 工程思考专栏</span>
        </div>

        <h1 className="text-2xl sm:text-[30px] font-semibold tracking-[-0.025em] text-[var(--gray-12)] leading-snug">
          {skill.title}
        </h1>

        <p className="text-[14.5px] leading-relaxed text-[var(--gray-8)]">{skill.summary}</p>

        <div className="flex flex-wrap gap-1.5">
          {skill.badges.map((badge) => (
            <span
              key={badge}
              className="px-2 py-0.5 rounded-md font-mono text-[11px] bg-[var(--surface-1)] border border-[var(--gray-4)] text-[var(--gray-9)]"
            >
              #{badge}
            </span>
          ))}
        </div>
      </header>

      <ScrollSpyToc headings={headings} renderTick={renderTick} />
      <SafeMarkdown
        markdown={skill.content}
        onRendered={() => setRenderTick((t) => t + 1)}
      />
    </article>
  );
};

export default AISkillDetail;
