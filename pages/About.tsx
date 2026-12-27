import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  EnvelopeSimple,
  FilePdf,
  GithubLogo,
  Globe,
  GraduationCap,
  Phone,
} from '@phosphor-icons/react';
import { PageBanner } from '../components/PageBanner';
import { HalftonePortrait } from '../components/HalftonePortrait';
import { CrosshairDivider } from '../components/ArchitecturalFrame';
import { SectionHeader } from '../components/SectionHeader';
import { EXPERIENCES, LEGACY_SITES, PROFILE_META } from '../data/experience';
import { playSound } from '../utils/sound';

const About: React.FC = () => {
  const contactCards = [
    {
      label: 'GitHub',
      value: `@${PROFILE_META.githubHandle}`,
      href: PROFILE_META.githubUrl,
      external: true,
      icon: <GithubLogo size={18} weight="duotone" aria-hidden="true" />,
    },
    {
      label: 'Email',
      value: PROFILE_META.email,
      href: `mailto:${PROFILE_META.email}`,
      external: false,
      icon: <EnvelopeSimple size={18} weight="duotone" aria-hidden="true" />,
    },
    {
      label: 'Phone',
      value: PROFILE_META.phone,
      href: `tel:${PROFILE_META.phone}`,
      external: false,
      icon: <Phone size={18} weight="duotone" aria-hidden="true" />,
    },
    {
      label: 'Resume PDF',
      value: '麦旻轩个人简历-v7.pdf',
      href: PROFILE_META.resumeUrl,
      external: true,
      icon: <FilePdf size={18} weight="duotone" aria-hidden="true" />,
    },
    {
      label: 'Hexo 旧主博客',
      value: 'klaypeter.github.io',
      href: 'https://klaypeter.github.io/',
      external: true,
      icon: <Globe size={18} weight="duotone" aria-hidden="true" />,
    },
    {
      label: 'VuePress 知识库',
      value: 'learning-share',
      href: 'https://klaypeter.github.io/learning-share/',
      external: true,
      icon: <BookOpen size={18} weight="duotone" aria-hidden="true" />,
    },
  ];

  const skillGroups = [
    {
      title: '前端工程',
      items: ['React 19', 'TypeScript', 'Next.js 14', 'Vue 3', 'Nuxt 3', 'Tailwind CSS', 'Vite'],
    },
    {
      title: 'AI 应用与工程化',
      items: ['LLM Integration', 'RAG', 'SSE Streaming', 'Agent Workflow', 'MCP / Skills', 'Vibe Coding'],
    },
    {
      title: '全栈与部署',
      items: ['Node.js', 'NestJS', 'Express', 'MongoDB', 'MySQL', 'Docker', 'Nginx'],
    },
  ];

  return (
    <div>
      <PageBanner
        title="关于我"
        subtitle="软件工程 2026 应届毕业生，专注前端工程、AI 应用集成与有温度的交互体验设计。"
        badge={PROFILE_META.location}
      />

      {/* Profile Intro */}
      <section className="flex flex-col-reverse sm:flex-row items-center sm:items-start justify-between gap-8 mb-12">
        <div className="flex-1 space-y-4 text-[14.5px] leading-[1.85] text-[var(--gray-10)]">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-[11.5px] font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{PROFILE_META.statusText}</span>
          </div>

          <p>
            你好，我是<strong className="font-semibold text-[var(--gray-12)]">麦旻轩（MMX / KlayPeter）</strong>，目前就读于惠州学院软件工程本科（2022–2026）。
          </p>
          <p>
            我相信下一代 Web 应用不只是静态表单和列表，而是能结合大语言模型、流式反馈与细腻微交互的「协作伙伴」。我的开发理念是
            <strong className="font-semibold text-[var(--gray-12)]">「用工程化思维和 AI 杠杆创造真正好用的产品」</strong>
            ——把重复细节交给工具，把精力倾注在系统架构、信息设计与体验质感上。
          </p>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <a
              href={PROFILE_META.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playSound('click')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--gray-12)] text-[var(--gray-1)] text-[13px] font-medium hover:opacity-90 transition-opacity"
            >
              <FilePdf size={15} weight="duotone" aria-hidden="true" />
              <span>下载简历 PDF</span>
            </a>
            <a
              href={`mailto:${PROFILE_META.email}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-12)] text-[13px] font-medium hover:border-[var(--gray-6)] transition-colors"
            >
              <EnvelopeSimple size={15} weight="duotone" aria-hidden="true" />
              <span>发送邮件</span>
            </a>
          </div>
        </div>

        <div className="shrink-0">
          <HalftonePortrait size={190} />
        </div>
      </section>

      <CrosshairDivider className="my-10" />

      {/* Contact Grid */}
      <section className="mb-12">
        <SectionHeader index="01" title="联系方式与在线入口" subtitle="Contact & Links" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {contactCards.map((c) => (
            <a
              key={c.label}
              href={c.href}
              target={c.external ? '_blank' : undefined}
              rel={c.external ? 'noopener noreferrer' : undefined}
              onClick={() => playSound('tick')}
              className="group flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] hover:bg-[var(--surface-1)] hover:border-[var(--gray-6)] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] flex items-center justify-center text-[var(--gray-10)] group-hover:text-[var(--signal)] shrink-0">
                  {c.icon}
                </span>
                <div className="min-w-0">
                  <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--gray-7)]">
                    {c.label}
                  </div>
                  <div className="text-[13.5px] font-medium text-[var(--gray-12)] truncate">
                    {c.value}
                  </div>
                </div>
              </div>
              <ArrowUpRight
                size={14}
                className="text-[var(--gray-7)] group-hover:text-[var(--signal)] shrink-0"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </section>

      <CrosshairDivider className="my-10" />

      {/* Tech Stack & Education */}
      <section className="mb-12">
        <SectionHeader index="02" title="技术栈图谱" subtitle="Capabilities" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-4 space-y-3"
            >
              <h3 className="text-[13.5px] font-semibold text-[var(--gray-12)]">{group.title}</h3>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="px-2 py-0.5 rounded-md font-mono text-[11px] bg-[var(--gray-1)] border border-[var(--gray-4)] text-[var(--gray-10)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <CrosshairDivider className="my-10" />

      {/* Education & Milestones */}
      <section>
        <SectionHeader index="03" title="教育与建站里程碑" subtitle="Milestones" />
        <div className="space-y-3">
          {EXPERIENCES.map((exp) => (
            <div
              key={exp.id}
              className="rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <GraduationCap size={15} className="text-[var(--signal)] shrink-0" aria-hidden="true" />
                  <span className="text-[14px] font-semibold text-[var(--gray-12)]">{exp.org}</span>
                </div>
                <div className="text-[12.5px] text-[var(--gray-9)]">{exp.role}</div>
                <p className="text-[12.5px] text-[var(--gray-8)]">{exp.summary}</p>
              </div>
              <span className="font-mono-tabular text-[11.5px] text-[var(--gray-7)] shrink-0">
                {exp.period}
              </span>
            </div>
          ))}

          {/* Link to the two archived legacy notes */}
          <div className="rounded-xl border border-dashed border-[var(--gray-5)] bg-[var(--surface-1)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[13px] text-[var(--gray-9)]">
              想看我前两代个人博客（{LEGACY_SITES.map((s) => s.name).join(' / ')}）的完整搭建复盘？
            </div>
            <Link
              to="/writing?tab=archive"
              onClick={() => playSound('tick')}
              className="font-mono text-[12px] text-[var(--signal)] hover:underline shrink-0"
            >
              查看旧站归档 →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
