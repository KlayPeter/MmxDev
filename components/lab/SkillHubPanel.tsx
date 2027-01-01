import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowsClockwise,
  ArrowUpRight,
  Check,
  Desktop,
  FolderLock,
  GithubLogo,
  ShieldCheck,
  Star,
  TerminalWindow,
} from '@phosphor-icons/react';
import {
  MY_INSTALLED_SKILLS,
  PersonalSkillCategory,
  PersonalSkillItem,
  SKILL_MARKET_DIRECTORIES,
} from '../../data/labSkills';
import { fetchSkillLeaderboard, LiveSkillRankItem } from '../../services/liveFeeds';
import { SegmentedTabs } from '../SegmentedTabs';
import { NativeDialog } from '../NativeDialog';
import { useToast } from '../../context/ToastContext';
import { playSound } from '../../utils/sound';

const SKILL_CATEGORIES: ('全部' | PersonalSkillCategory)[] = [
  '全部',
  '本人自研',
  'UI 设计',
  '工程规范',
  '论文与办公',
  '元技能',
];

function formatCompactCount(num: number): string {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(num);
}

/**
 * Flat View A: Open-Source Agent Skill Live Leaderboard (Direct GitHub Stars + CLI copy)
 */
export const SkillLeaderboardView: React.FC = () => {
  const { showToast } = useToast();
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

  const copyCommand = async (id: string, cmd: string, label: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(cmd);
      }
      playSound('pop');
      setCopiedId(id);
      showToast({ text: `已复制安装命令：${label}`, tone: 'success', durationMs: 2400 });
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-[var(--gray-12)] flex items-center gap-2 flex-wrap">
            <span>开源免费 Agent Skill 实时榜</span>
            <span
              className={`px-2 py-0.5 rounded-full font-mono text-[10px] border ${
                isLive
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)]'
              }`}
            >
              {loading ? 'SYNCING...' : isLive ? 'LIVE GITHUB STARS' : 'SNAPSHOT CACHE'}
            </span>
          </h2>
          <p className="text-[12.5px] text-[var(--gray-8)] mt-0.5">
            直连 GitHub API 按实时 Star 排序，收录 Anthropic、Superpowers、卡兹克 khazix-skills 与我的开源仓库。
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
                  onClick={() => copyCommand(`cmd-${item.id}`, item.installCmd, item.repo)}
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

      {/* Security Awareness Note */}
      <div className="rounded-xl border border-dashed border-[var(--gray-5)] bg-[var(--surface-1)] px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] text-[var(--gray-9)]">
        <ShieldCheck
          size={16}
          weight="duotone"
          className="text-[var(--signal)] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <span>
          <strong className="text-[var(--gray-12)]">安全安装提示：</strong>
          仅收录源码公开、社区验证的官方与知名作者仓库；安装任意第三方 Skill 前建议先审查仓库中的{' '}
          <code className="font-mono text-[11px]">SKILL.md</code> 与附带脚本。
        </span>
      </div>

      {/* Open Skill Market Directories */}
      <div className="pt-1">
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
  );
};

/**
 * Flat View B: My Personal Installed & Self-Authored Skill Arsenal
 */
export const MySkillArsenalView: React.FC = () => {
  const { showToast } = useToast();
  const [selectedCat, setSelectedCat] = useState<'全部' | PersonalSkillCategory>('全部');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [inspectSkill, setInspectSkill] = useState<PersonalSkillItem | null>(null);

  const openSourceCount = useMemo(
    () => MY_INSTALLED_SKILLS.filter((s) => !s.isLocalCustom).length,
    []
  );

  const filteredMySkills = useMemo(() => {
    if (selectedCat === '全部') return MY_INSTALLED_SKILLS;
    return MY_INSTALLED_SKILLS.filter((s) => s.category === selectedCat);
  }, [selectedCat]);

  const copyCommand = async (id: string, cmd: string, label: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(cmd);
      }
      playSound('pop');
      setCopiedId(id);
      showToast({ text: `已复制安装命令：${label}`, tone: 'success', durationMs: 2400 });
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section className="space-y-5">
      {/* Compact Self-Built Open-Source Showcase Strip */}
      <div className="rounded-xl border border-[var(--signal-border)] bg-[var(--surface-1)] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[12px]">
        <div className="flex items-center gap-2 text-[var(--gray-10)]">
          <Desktop size={15} className="text-[var(--signal)] shrink-0" aria-hidden="true" />
          <span>
            本人开源的 Skill 仓库与桌面管理器（{openSourceCount} 开源直达 ·{' '}
            {MY_INSTALLED_SKILLS.length - openSourceCount} 本机私有）：
          </span>
        </div>
        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <a
            href="https://github.com/KlayPeter/peter-skills"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSound('click')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--signal)] text-white font-mono text-[11px] font-medium hover:opacity-90 transition-opacity"
          >
            <span>peter-skills (6 合 1)</span>
            <ArrowUpRight size={11} aria-hidden="true" />
          </a>
          <a
            href="https://github.com/KlayPeter/control-yours-skills"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSound('click')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-11)] font-mono text-[11px] hover:border-[var(--signal)] hover:text-[var(--signal)] transition-colors"
          >
            <span>Control Your Skills</span>
            <ArrowUpRight size={11} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Single-Row Category Filter */}
      <SegmentedTabs
        layoutId="skillhub-cat-tabs"
        ariaLabel="筛选 Skill 分类"
        variant="pills"
        sound="tick"
        value={selectedCat}
        onChange={setSelectedCat}
        items={SKILL_CATEGORIES.map((cat) => ({
          id: cat,
          label: cat,
          badge:
            cat === '全部'
              ? MY_INSTALLED_SKILLS.length
              : MY_INSTALLED_SKILLS.filter((s) => s.category === cat).length,
        }))}
      />

      {/* Skill Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {filteredMySkills.map((skill) => {
          const isCopied = copiedId === skill.id;
          return (
            <div
              key={skill.id}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                skill.highlight
                  ? 'border-[var(--signal-border)] bg-[var(--surface-1)]'
                  : 'border-[var(--gray-4)] bg-[var(--gray-1)] hover:border-[var(--gray-5)]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {skill.repoUrl ? (
                      <a
                        href={skill.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => playSound('click')}
                        className="group/link inline-flex items-center gap-1 font-mono text-[13.5px] font-semibold text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors"
                      >
                        <span className="truncate">{skill.name}</span>
                        <ArrowUpRight
                          size={12}
                          className="shrink-0 opacity-70 group-hover/link:opacity-100"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[13.5px] font-semibold text-[var(--gray-12)]">
                        <FolderLock size={13} className="text-[var(--gray-8)] shrink-0" aria-hidden="true" />
                        <span className="truncate">{skill.name}</span>
                      </span>
                    )}

                    <div className="font-mono text-[10.5px] text-[var(--gray-7)] truncate mt-0.5">
                      {skill.repo ? skill.repo : skill.sourcePath}
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-8)] shrink-0">
                    {skill.category}
                  </span>
                </div>

                <p className="text-[12.5px] leading-relaxed text-[var(--gray-9)]">
                  {skill.summary}
                </p>
              </div>

              <div className="pt-2.5 hairline-dashed-t flex items-center justify-between gap-2 flex-wrap">
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${
                    skill.isLocalCustom
                      ? 'border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)]'
                      : skill.category === '本人自研'
                      ? 'border-[var(--signal-border)] bg-[var(--signal-soft)] text-[var(--signal)]'
                      : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {skill.sourceLabel}
                </span>

                <div className="flex items-center gap-1.5">
                  {skill.repoUrl ? (
                    <>
                      {skill.installCmd && (
                        <button
                          type="button"
                          title={skill.installCmd}
                          onClick={() => copyCommand(skill.id, skill.installCmd!, skill.name)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--gray-4)] bg-[var(--gray-1)] text-[10.5px] font-mono text-[var(--gray-9)] hover:border-[var(--signal)] hover:text-[var(--signal)] transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check size={11} className="text-emerald-500" />
                              <span>已复制</span>
                            </>
                          ) : (
                            <>
                              <TerminalWindow size={11} aria-hidden="true" />
                              <span>安装命令</span>
                            </>
                          )}
                        </button>
                      )}
                      <a
                        href={skill.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => playSound('click')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--gray-12)] text-[var(--gray-1)] text-[10.5px] font-mono hover:opacity-90 transition-opacity"
                      >
                        <GithubLogo size={11} weight="fill" aria-hidden="true" />
                        <span>去仓库</span>
                        <ArrowUpRight size={10} aria-hidden="true" />
                      </a>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        playSound('pop');
                        setInspectSkill(skill);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--gray-4)] bg-[var(--gray-2)] text-[10.5px] font-mono text-[var(--gray-9)] hover:border-[var(--gray-6)] hover:text-[var(--gray-12)] transition-colors cursor-pointer"
                    >
                      <FolderLock size={11} aria-hidden="true" />
                      <span>私有说明</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Honest Local Custom Skill Detail Dialog */}
      <NativeDialog
        open={inspectSkill !== null}
        onClose={() => setInspectSkill(null)}
        ariaLabel={inspectSkill ? `${inspectSkill.name} 技能说明` : '私有技能说明'}
        className="w-full max-w-md"
      >
        {inspectSkill && (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="pr-8 space-y-1">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[var(--signal)]">
                <FolderLock size={12} aria-hidden="true" />
                <span>LOCAL CUSTOM SKILL · 未公开仓库</span>
              </div>
              <h3 className="text-[17px] font-semibold font-mono text-[var(--gray-12)]">
                {inspectSkill.name}
              </h3>
            </div>

            <p className="text-[13px] leading-relaxed text-[var(--gray-10)]">
              {inspectSkill.summary}
            </p>

            <div className="rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-3 space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-[var(--gray-7)]">本机目录</span>
                <span className="text-[var(--gray-11)] truncate">{inspectSkill.sourcePath}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--gray-7)]">运行环境</span>
                <span className="text-[var(--gray-11)]">{inspectSkill.platforms.join(' · ')}</span>
              </div>
            </div>

            <p className="text-[12px] text-[var(--gray-8)] leading-relaxed">
              该技能针对个人论文模板或特定工作流定制，目前保存在本机工作区未单独开源；你可以查看我开源的技能仓库与桌面管理工具：
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 hairline-dashed-t">
              <button
                type="button"
                onClick={() => setInspectSkill(null)}
                className="px-3 py-1.5 rounded-lg border border-[var(--gray-4)] text-[12px] text-[var(--gray-9)] cursor-pointer"
              >
                关闭
              </button>
              <a
                href="https://github.com/KlayPeter/peter-skills"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--gray-12)] text-[var(--gray-1)] text-[12px] font-medium hover:opacity-90"
              >
                <span>peter-skills</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </NativeDialog>
    </section>
  );
};
