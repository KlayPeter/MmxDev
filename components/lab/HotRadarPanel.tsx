import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowsClockwise,
  ArrowUpRight,
  Broadcast,
  Fire,
  GithubLogo,
  Globe,
  Lightning,
  Newspaper,
  PlugsConnected,
  Sparkle,
} from '@phosphor-icons/react';
import {
  AiHotDailyReport,
  fetchAiHotDaily,
  fetchAiHotLatestItems,
  fetchAiHotTopics,
  fetchCustomDailyHot,
  fetchDevToHot,
  fetchGitHubHotRepos,
  fetchHackerNewsTop,
  getSavedCustomHotApi,
  GitHubRadarTopic,
  HotFeedItem,
  saveCustomHotApi,
} from '../../services/liveFeeds';
import { SegmentedTabs } from '../SegmentedTabs';
import { useToast } from '../../context/ToastContext';
import { playSound } from '../../utils/sound';

type RadarSource = 'aihot-hot' | 'aihot-daily' | 'aihot-latest' | 'hn' | 'github' | 'devto' | 'cn-custom';

const DAILY_HOT_BOARDS = [
  { id: 'juejin', label: '稀土掘金' },
  { id: 'v2ex', label: 'V2EX' },
  { id: '36kr', label: '36Kr' },
  { id: 'sspai', label: '少数派' },
  { id: 'zhihu', label: '知乎热榜' },
];

export const HotRadarPanel: React.FC = () => {
  const { showToast } = useToast();
  // Default directly to Khazix's AIHOT 2.0 real-time multi-source Chinese AI hot topics!
  const [source, setSource] = useState<RadarSource>('aihot-hot');
  const [ghTopic, setGhTopic] = useState<GitHubRadarTopic>('ai-agents');
  const [devtoTag, setDevtoTag] = useState<'' | 'ai' | 'react' | 'webdev'>('ai');

  const [items, setItems] = useState<HotFeedItem[]>([]);
  const [dailyReport, setDailyReport] = useState<AiHotDailyReport | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [customUrl, setCustomUrl] = useState<string>(() => getSavedCustomHotApi());
  const [customBoard, setCustomBoard] = useState('juejin');
  const [customError, setCustomError] = useState<string | undefined>(undefined);
  const reqIdRef = useRef(0);

  const isAiHotSource =
    source === 'aihot-hot' || source === 'aihot-daily' || source === 'aihot-latest';

  const loadFeed = async (force = false) => {
    const reqId = ++reqIdRef.current;
    setLoading(true);
    setCustomError(undefined);
    try {
      if (source === 'aihot-hot') {
        const res = await fetchAiHotTopics(force);
        if (reqId !== reqIdRef.current) return;
        setItems(res.items);
        setDailyReport(null);
        setIsLive(res.live);
      } else if (source === 'aihot-daily') {
        const res = await fetchAiHotDaily(force);
        if (reqId !== reqIdRef.current) return;
        setDailyReport(res.report);
        setItems([]);
        setIsLive(res.live);
      } else if (source === 'aihot-latest') {
        const res = await fetchAiHotLatestItems(force);
        if (reqId !== reqIdRef.current) return;
        setItems(res.items);
        setDailyReport(null);
        setIsLive(res.live);
      } else if (source === 'hn') {
        const res = await fetchHackerNewsTop(force);
        if (reqId !== reqIdRef.current) return;
        setItems(res.items);
        setDailyReport(null);
        setIsLive(res.live);
      } else if (source === 'github') {
        const res = await fetchGitHubHotRepos(ghTopic, force);
        if (reqId !== reqIdRef.current) return;
        setItems(res.items);
        setDailyReport(null);
        setIsLive(res.live);
      } else if (source === 'devto') {
        const res = await fetchDevToHot(devtoTag, force);
        if (reqId !== reqIdRef.current) return;
        setItems(res.items);
        setDailyReport(null);
        setIsLive(res.live);
      } else if (source === 'cn-custom') {
        setDailyReport(null);
        if (!customUrl.trim()) {
          setItems([]);
          setIsLive(false);
        } else {
          const res = await fetchCustomDailyHot(customUrl, customBoard);
          if (reqId !== reqIdRef.current) return;
          setItems(res.items);
          setIsLive(res.live);
          setCustomError(res.error);
        }
      }
    } finally {
      if (reqId === reqIdRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadFeed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, ghTopic, devtoTag, customBoard]);

  const handleSaveCustomApi = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('pop');
    saveCustomHotApi(customUrl);
    showToast({
      text: customUrl.trim() ? '已保存中文热榜 API 地址并开始拉取' : '已清空自定义热榜地址',
      tone: 'signal',
    });
    loadFeed(true);
  };

  return (
    <div className="space-y-5">
      {/* Header & Spring-Sliding Source Switcher */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SegmentedTabs
            layoutId="radar-source-tabs"
            ariaLabel="选择热点信息源"
            variant="pills"
            sound="switch"
            value={source}
            onChange={setSource}
            items={[
              { id: 'aihot-hot', label: 'AIHOT 热点榜', icon: <Fire size={14} weight="fill" /> },
              { id: 'aihot-daily', label: 'AIHOT 每日日报', icon: <Sparkle size={14} weight="fill" /> },
              { id: 'aihot-latest', label: 'AI 精选快讯', icon: <Lightning size={14} weight="fill" /> },
              { id: 'hn', label: 'Hacker News', icon: <Globe size={14} /> },
              { id: 'github', label: 'GitHub 热榜', icon: <GithubLogo size={14} /> },
              { id: 'devto', label: 'Dev.to', icon: <Newspaper size={14} /> },
              { id: 'cn-custom', label: '自定义中文榜', icon: <PlugsConnected size={14} /> },
            ]}
          />

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10.5px] border ${
                isLive
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)]'
              }`}
            >
              <Broadcast size={12} aria-hidden="true" />
              <span>{loading ? 'FETCHING...' : isLive ? 'LIVE API' : 'STANDBY'}</span>
            </span>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                playSound('click');
                loadFeed(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] text-[12px] text-[var(--gray-10)] hover:border-[var(--signal)] disabled:opacity-50 cursor-pointer"
            >
              <ArrowsClockwise size={13} className={loading ? 'animate-spin' : ''} />
              <span>刷新</span>
            </button>
          </div>
        </div>

        {/* Authentic AIHOT Attribution Banner (Required by AIHOT Public API personal non-commercial terms) */}
        {isAiHotSource && (
          <div className="rounded-xl border border-[var(--signal-border)] bg-[var(--surface-1)] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px]">
            <div className="text-[var(--gray-9)]">
              <span className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-[var(--signal-soft)] text-[var(--signal)] mr-2">
                AIHOT 2.0
              </span>
              实时直连{' '}
              <a
                href="https://aihot.news/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--gray-12)] hover:text-[var(--signal)] underline decoration-[var(--gray-5)] underline-offset-2"
              >
                aihot.news
              </a>{' '}
              公开只读接口（数字生命卡兹克开源，个人非商业免费使用 · 多信源 AI 聚类与中文日报）。
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] shrink-0">
              <a
                href="https://aihot.news/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--signal)] hover:underline"
              >
                <span>访问原站</span>
                <ArrowUpRight size={11} aria-hidden="true" />
              </a>
              <a
                href="https://github.com/KKKKhazix/AIHOT"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--gray-9)] hover:text-[var(--gray-12)]"
              >
                <span>开源仓库</span>
                <ArrowUpRight size={11} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Sub-topic filters for GitHub / Dev.to */}
      {source === 'github' && (
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ai-agents', label: 'AI Agent 热门' },
              { id: 'skills-mcp', label: 'Skills & MCP 生态' },
              { id: 'frontend-creative', label: '创意编码 / WebGL' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playSound('tick');
                setGhTopic(t.id);
              }}
              className={`px-2.5 py-1 rounded-md text-[11.5px] font-mono transition-colors cursor-pointer ${
                ghTopic === t.id
                  ? 'bg-[var(--signal-soft)] text-[var(--signal)] border border-[var(--signal-border)]'
                  : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-8)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {source === 'devto' && (
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ai', label: '#ai' },
              { id: 'react', label: '#react' },
              { id: 'webdev', label: '#webdev' },
              { id: '', label: '全站周榜' },
            ] as const
          ).map((t) => (
            <button
              key={t.id || 'all'}
              type="button"
              onClick={() => {
                playSound('tick');
                setDevtoTag(t.id);
              }}
              className={`px-2.5 py-1 rounded-md text-[11.5px] font-mono transition-colors cursor-pointer ${
                devtoTag === t.id
                  ? 'bg-[var(--signal-soft)] text-[var(--signal)] border border-[var(--signal-border)]'
                  : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-8)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Custom Chinese Hot Feed Config (DailyHotApi / NewsNow) */}
      {source === 'cn-custom' && (
        <div className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-4 sm:p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="text-[14.5px] font-semibold text-[var(--gray-12)]">
              扩展其他中文平台热榜（DailyHotApi / NewsNow）
            </h3>
            <p className="text-[12.5px] text-[var(--gray-8)] leading-relaxed">
              开源项目{' '}
              <a
                href="https://github.com/imsyy/DailyHotApi"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--signal)] hover:underline"
              >
                imsyy/DailyHotApi
              </a>{' '}
              可一键免费部署到 Vercel，聚合稀土掘金、V2EX、36Kr、知乎、少数派等 60+ 平台。填上你的部署域名即可实时拉取：
            </p>
          </div>

          <form onSubmit={handleSaveCustomApi} className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="例如：https://your-daily-hot.vercel.app"
              className="flex-1 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-1)] px-3 py-2 text-[13px] font-mono text-[var(--gray-12)] placeholder:text-[var(--gray-7)] focus:outline-none focus:border-[var(--signal)]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[var(--gray-12)] text-[var(--gray-1)] text-[12.5px] font-medium hover:opacity-90 cursor-pointer shrink-0"
            >
              保存并拉取
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5">
            {DAILY_HOT_BOARDS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  playSound('tick');
                  setCustomBoard(b.id);
                }}
                className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium cursor-pointer ${
                  customBoard === b.id
                    ? 'bg-[var(--signal)] text-white'
                    : 'border border-[var(--gray-4)] bg-[var(--gray-1)] text-[var(--gray-9)]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          {customError && (
            <div className="text-[12px] font-mono text-[var(--signal)]">{customError}</div>
          )}

          <div className="pt-2 hairline-dashed-t flex flex-wrap gap-3 font-mono text-[11.5px]">
            <a
              href="https://github.com/ourongxing/newsnow"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--gray-10)] hover:text-[var(--signal)]"
            >
              <Globe size={13} />
              <span>NewsNow 开源热榜</span>
              <ArrowUpRight size={11} />
            </a>
            <a
              href="https://huggingface.co/papers"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--gray-10)] hover:text-[var(--signal)]"
            >
              <Globe size={13} />
              <span>Hugging Face Daily Papers</span>
              <ArrowUpRight size={11} />
            </a>
            <a
              href="https://github.com/trending"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--gray-10)] hover:text-[var(--signal)]"
            >
              <GithubLogo size={13} />
              <span>GitHub Trending</span>
              <ArrowUpRight size={11} />
            </a>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-18 rounded-xl border border-[var(--gray-4)] bg-[var(--surface-1)] animate-pulse"
            />
          ))}
        </div>
      ) : source === 'aihot-daily' ? (
        /* Dedicated AIHOT Daily Chinese Digest Renderer */
        dailyReport ? (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)] p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[12px] font-semibold px-2 py-0.5 rounded bg-[var(--gray-12)] text-[var(--gray-1)]">
                    {dailyReport.date}
                  </span>
                  <h3 className="text-[15.5px] font-semibold text-[var(--gray-12)]">
                    AIHOT 每日中文精选日报
                  </h3>
                </div>
                <a
                  href={dailyReport.reportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--signal)] hover:underline"
                >
                  <span>在 AIHOT 阅读完整日报</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>
              {(dailyReport.leadTitle || dailyReport.leadParagraph) && (
                <div className="pt-2 hairline-dashed-t space-y-1.5">
                  {dailyReport.leadTitle && (
                    <div className="text-[14.5px] font-semibold text-[var(--gray-12)] leading-snug">
                      头版导读：{dailyReport.leadTitle}
                    </div>
                  )}
                  {dailyReport.leadParagraph && (
                    <p className="text-[13px] leading-relaxed text-[var(--gray-10)]">
                      {dailyReport.leadParagraph}
                    </p>
                  )}
                </div>
              )}
            </div>

            {dailyReport.highlights.length > 0 && (
              <div className="space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--signal)] flex items-center gap-1.5">
                  <Sparkle size={12} weight="fill" aria-hidden="true" />
                  <span>今日核心亮点 · HIGHLIGHTS ({dailyReport.highlights.length})</span>
                </div>
                <div className="space-y-3">
                  {dailyReport.highlights.map((h) => (
                    <article
                      key={h.id}
                      className="rounded-2xl border border-[var(--signal-border)] bg-[var(--gray-1)] p-4 sm:p-4.5 space-y-2 hover:bg-[var(--surface-1)] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <a
                          href={h.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => playSound('tick')}
                          className="text-[14.5px] font-semibold text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors leading-snug"
                        >
                          {h.title}
                        </a>
                        <a
                          href={h.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="打开原文"
                          className="text-[var(--gray-7)] hover:text-[var(--signal)] shrink-0 pt-0.5"
                        >
                          <ArrowUpRight size={14} />
                        </a>
                      </div>
                      {h.summary && (
                        <p className="text-[13px] leading-relaxed text-[var(--gray-9)]">
                          {h.summary}
                        </p>
                      )}
                      <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[11px] text-[var(--gray-7)]">
                        <span>信源：{h.sourceName}</span>
                        <a
                          href={h.aihotUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[var(--signal)] transition-colors"
                        >
                          via AIHOT ↗
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {dailyReport.sections.map((sec) => (
              <div key={sec.label} className="space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--gray-8)] pb-1.5 hairline-dashed-b">
                  {sec.label} · {sec.items.length} 条
                </div>
                <div className="divide-y divide-[var(--gray-4)] border border-[var(--gray-4)] rounded-2xl overflow-hidden bg-[var(--gray-1)]">
                  {sec.items.map((it) => (
                    <div
                      key={it.id}
                      className="p-4 hover:bg-[var(--surface-1)] transition-colors space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <a
                          href={it.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => playSound('tick')}
                          className="text-[13.5px] font-medium text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors leading-snug"
                        >
                          {it.title}
                        </a>
                        <a
                          href={it.aihotUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-[10.5px] text-[var(--gray-7)] hover:text-[var(--signal)] shrink-0"
                        >
                          AIHOT ↗
                        </a>
                      </div>
                      {it.summary && (
                        <p className="text-[12.5px] leading-relaxed text-[var(--gray-9)]">
                          {it.summary}
                        </p>
                      )}
                      <div className="font-mono text-[10.5px] text-[var(--gray-7)]">
                        {it.sourceName}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-[13px] text-[var(--gray-8)] border border-dashed border-[var(--gray-4)] rounded-xl">
            今日 AIHOT 日报暂时拉取失败，点击右上角刷新重试或前往{' '}
            <a
              href="https://aihot.news/daily"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--signal)] hover:underline"
            >
              aihot.news/daily
            </a>
            。
          </div>
        )
      ) : items.length > 0 ? (
        /* Unified Clean Ranked List for AIHOT Hot Topics / Latest / HN / GitHub / Dev.to */
        <div className="divide-y divide-[var(--gray-4)] border border-[var(--gray-4)] rounded-2xl overflow-hidden bg-[var(--gray-1)]">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="group p-3.5 sm:px-4 hover:bg-[var(--surface-1)] transition-colors flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <span
                  className={`font-mono-tabular text-[11.5px] pt-0.5 w-5 shrink-0 ${
                    idx < 3 && isAiHotSource
                      ? 'text-[var(--signal)] font-semibold'
                      : 'text-[var(--gray-7)]'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 space-y-1 flex-1">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playSound('tick')}
                    className="block text-[13.5px] sm:text-[14px] font-medium text-[var(--gray-12)] hover:text-[var(--signal)] transition-colors leading-snug"
                  >
                    {item.title}
                  </a>
                  {item.summary && (
                    <p className="text-[12.5px] text-[var(--gray-9)] leading-relaxed line-clamp-2">
                      {item.summary}
                    </p>
                  )}
                  <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-[11.5px] text-[var(--gray-8)]">
                    <span className="truncate">{item.meta}</span>
                    {item.secondaryUrl && item.secondaryLabel && (
                      <a
                        href={item.secondaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[10.5px] text-[var(--signal)] hover:underline shrink-0"
                      >
                        {item.secondaryLabel} ↗
                      </a>
                    )}
                  </div>
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--gray-2)] text-[var(--gray-8)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 pt-0.5">
                {item.scoreLabel && (
                  <span className="font-mono-tabular text-[11px] px-2 py-0.5 rounded-md border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-10)]">
                    {item.scoreLabel}
                  </span>
                )}
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="打开原文"
                  className="text-[var(--gray-7)] hover:text-[var(--signal)] transition-colors"
                >
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : source !== 'cn-custom' ? (
        <div className="py-12 text-center text-[13px] text-[var(--gray-8)] border border-dashed border-[var(--gray-4)] rounded-xl">
          暂时没有拉取到热点数据，点击右上角刷新重试。
        </div>
      ) : null}
    </div>
  );
};
