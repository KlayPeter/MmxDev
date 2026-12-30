import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowsClockwise,
  ArrowUpRight,
  Check,
  Copy,
  Desktop,
  ShieldCheck,
  Sparkle,
  Star,
  TerminalWindow,
  Trophy,
} from '@phosphor-icons/react';
import {
  MY_INSTALLED_SKILLS,
  PersonalSkillCategory,
  SKILL_MARKET_DIRECTORIES,
} from '../../data/labSkills';
import { fetchSkillLeaderboard, LiveSkillRankItem } from '../../services/liveFeeds';
import { SegmentedTabs } from '../SegmentedTabs';
import { useToast } from '../../context/ToastContext';
import { playSound } from '../../utils/sound';

const SKILL_CATEGORIES: ('全部' | PersonalSkillCategory)[] = [
  '全部',
  'UI 设计',
  '工程规范',
  '论文与办公',
  '元技能',
];

function formatCompactCount(num: number): string {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(num);
}

export const SkillHubPanel: React.FC = () => {
  const { showToast } = useToast();
  const [selectedCat, setSelectedCat] = useState<'全部' | PersonalSkillCategory>('全部');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<LiveSkillRankItem[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadLeaderboard = async (force = false) => {
    setLoading(true);
    try {
      const res = await fetchSkillLeaderboard(force);
      setLeaderboard(res.items);
      setIsLive(res.live);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard(false);
  }, []);

  const filteredMySkills = useMemo(() => {
    if (selectedCat === '全部') return MY_INSTALLED_SKILLS;
    return MY_INSTALLED_SKILLS.filter((s) => s.category === selectedCat);
  }, [selectedCat]);

  const copyText = async (id: string, text: string, toastMsg = '已复制到剪贴板') => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      playSound('pop');
      setCopiedId(id);
      showToast({ text: toastMsg, tone: 'success', durationMs: 2200 });
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-10">
      {/* A. Featured Spotlight: User's own Control Your Skills desktop manager */}
      <section className="calibration-frame rounded-2xl border border-[var(--signal-border)] bg-[var(--surface-1)] p-5 sm:p-6">
        <span className="calibration-corners" aria-hidden="true" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--signal)]">
              <Desktop size={13} weight="duotone" aria-hidden="true" />
              <span>个人自研 · LOCAL-FIRST SKILL MANAGER</span>
            </div>
            <h2 className="text-[17px] font-semibold text-[var(--gray-12)] tracking-tight">
              Control Your Skills — 桌面端 Agent Skill 管理器
            </h2>
            <p className="text-[13px] text-[var(--gray-9)] leading-relaxed max-w-xl">
              基于 Electron + Next.js + SQLite 开发，支持本地 ZIP 与 GitHub 仓库审查安装，自动扫描管理本机 `.claude` / `.agents` / `.codex` 多端工作区技能。
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://github.com/KlayPeter/control-yours-skills"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playSound('click')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--gray-12)] text-[var(--gray-1)] text-[12.5px] font-medium hover:opacity-90 transition-opacity"
            >
              <span>GitHub 仓库</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <a
              href="https://github.com/KlayPeter/control-yours-skills/releases/latest"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-11)] text-[12px] hover:border-[var(--gray-6)] transition-colors"
            >
              <span>安装包</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* B. My Daily-Driver Installed Skills */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--gray-12)] flex items-center gap-2">
              <Sparkle size={16} weight="fill" className="text-[var(--signal)]" aria-hidden="true" />
              <span>我平时常用的 Skill 装备库</span>
              <span className="font-mono-tabular text-[11px] text-[var(--gray-7)]">
                ({MY_INSTALLED_SKILLS.length})
              </span>
            </h3>
            <p className="text-[12.5px] text-[var(--gray-8)] mt-0.5">
              全部盘点自当前开发机实际在用的 `.agents/skills`、`.claude/skills` 与插件工作流。
            </p>
          </div>

          <SegmentedTabs
            layoutId="skillhub-cat-tabs"
            ariaLabel="筛选 Skill 分类"
            variant="pills"
            sound="tick"
            value={selectedCat}
            onChange={setSelectedCat}
            items={SKILL_CATEGORIES.map((cat) => ({ id: cat, label: cat }))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredMySkills.map((skill) => {
            const isCopied = copiedId === skill.id;
            return (
              <div
                key={skill.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  skill.highlight
                    ? 'border-[var(--signal-border)] bg-[var(--surface-1)]'
                    : 'border-[var(--gray-4)] bg-[var(--gray-1)] hover:border-[var(--gray-5)]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[13px] font-semibold text-[var(--gray-12)]">
                      {skill.name}
                    </span>
                    <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-8)]">
                      {skill.category}
                    </span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[var(--gray-9)]">
                    {skill.summary}
                  </p>
                </div>

                <div className="space-y-2 pt-2 hairline-dashed-t">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {skill.platforms.map((p) => (
                        <span
                          key={p}
                          className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--gray-2)] text-[var(--gray-8)]"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(skill.id, skill.triggerExample, `已复制 ${skill.name} 用法示例`)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--gray-4)] bg-[var(--gray-1)] text-[10.5px] font-mono text-[var(--gray-9)] hover:border-[var(--signal)] hover:text-[var(--signal)] transition-colors cursor-pointer shrink-0"
                    >
                      {isCopied ? <Check size={11} /> : <Copy size={11} />}
                      <span>{isCopied ? '已复制示例' : '复制用法'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* C. Open-Source Free Skill Live Leaderboard */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--gray-12)] flex items-center gap-2">
              <Trophy size={16} weight="duotone" className="text-[var(--signal)]" aria-hidden="true" />
              <span>开源免费 Agent Skill 实时排行榜</span>
              <span
                className={`px-2 py-0.5 rounded-full font-mono text-[10px] border ${
                  isLive
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)]'
                }`}
              >
                {loading ? 'SYNCING...' : isLive ? 'LIVE GITHUB STARS' : 'SNAPSHOT CACHE'}
              </span>
            </h3>
            <p className="text-[12.5px] text-[var(--gray-8)] mt-0.5">
              精选社区高星且源码透明的开源 Skill 仓库，直连 GitHub API 按实时 Star 排序，附安全白名单提示。
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              playSound('click');
              loadLeaderboard(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[12px] text-[var(--gray-10)] hover:border-[var(--signal)] disabled:opacity-50 cursor-pointer w-fit shrink-0"
          >
            <ArrowsClockwise
              size={13}
              className={loading ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            <span>刷新实时 Stars</span>
          </button>
        </div>

        {/* Security Awareness Note (referencing LeaderboardCoup supply-chain audits) */}
        <div className="rounded-xl border border-dashed border-[var(--gray-5)] bg-[var(--surface-1)] px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] text-[var(--gray-9)]">
          <ShieldCheck
            size={16}
            weight="duotone"
            className="text-[var(--signal)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>
            <strong className="text-[var(--gray-12)]">安全安装提示：</strong>
            第三方野榜曾出现刷榜投毒包（LeaderboardCoup）。本榜单仅收录源码公开、社区长期验证的官方与知名作者仓库；安装前建议先审查 `SKILL.md` 及附带脚本。
          </span>
        </div>

        {/* Ranked Rows */}
        <div className="divide-y divide-[var(--gray-4)] border border-[var(--gray-4)] rounded-2xl overflow-hidden bg-[var(--gray-1)]">
          {leaderboard.map((item, idx) => {
            const rank = String(idx + 1).padStart(2, '0');
            const isCopied = copiedId === `cmd-${item.id}`;
            return (
              <div
                key={item.id}
                className="p-4 hover:bg-[var(--surface-1)] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg font-mono-tabular text-[12px] font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                      idx < 3
                        ? 'bg-[var(--signal-soft)] text-[var(--signal)] border border-[var(--signal-border)]'
                        : 'bg-[var(--gray-2)] text-[var(--gray-8)] border border-[var(--gray-4)]'
                    }`}
                  >
                    {rank}
                  </span>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <a
                        href={`https://github.com/${item.repo}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[14px] font-semibold text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors"
                      >
                        <span>{item.repo}</span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                      <span className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-8)]">
                        {item.category}
                      </span>
                      <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                        ✓ {item.verifiedNote}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[var(--gray-9)] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pl-10 sm:pl-0">
                  <div className="inline-flex items-center gap-1 font-mono-tabular text-[12.5px] font-semibold text-[var(--gray-12)]">
                    <Star size={13} weight="fill" className="text-[var(--signal)]" aria-hidden="true" />
                    <span>{formatCompactCount(item.stars)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyText(`cmd-${item.id}`, item.installCmd, `已复制 ${item.repo} 安装命令`)}
                    title={item.installCmd}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] hover:border-[var(--signal)] text-[11px] font-mono text-[var(--gray-10)] hover:text-[var(--gray-12)] transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check size={12} className="text-emerald-500" />
                        <span>已复制命令</span>
                      </>
                    ) : (
                      <>
                        <TerminalWindow size={12} aria-hidden="true" />
                        <span>复制安装命令</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Free Open Skill Market Directories Strip */}
        <div className="pt-2">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--gray-7)] mb-2.5">
            更多免费开源 Skill 市场与导航源
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {SKILL_MARKET_DIRECTORIES.map((dir) => (
              <a
                key={dir.name}
                href={dir.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group px-3.5 py-2.5 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] hover:border-[var(--gray-6)] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-[var(--gray-12)] group-hover:text-[var(--signal)] truncate">
                    {dir.name}
                  </div>
                  <div className="text-[11px] text-[var(--gray-8)] truncate">{dir.desc}</div>
                </div>
                <ArrowUpRight size={13} className="text-[var(--gray-7)] shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
