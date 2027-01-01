import { OPEN_SOURCE_SKILL_REPOS, OpenSourceSkillRepo } from '../data/labSkills';

export interface LiveSkillRankItem extends OpenSourceSkillRepo {
  stars: number;
  forks: number;
  updatedAt?: string;
  isLive: boolean;
}

export interface HotFeedItem {
  id: string;
  title: string;
  url: string;
  meta: string;
  summary?: string;
  scoreLabel?: string;
  tags?: string[];
  source: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
}

export interface AiHotDailyItem {
  id: string;
  title: string;
  summary: string;
  sourceName: string;
  originalUrl: string;
  aihotUrl: string;
}

export interface AiHotDailyReport {
  date: string;
  generatedAt?: string;
  leadTitle?: string;
  leadParagraph?: string;
  reportUrl: string;
  highlights: AiHotDailyItem[];
  sections: Array<{
    label: string;
    items: AiHotDailyItem[];
  }>;
}

interface CacheEnvelope<T> {
  ts: number;
  data: T;
  live: boolean;
}

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes client session cache

function readCache<T>(key: string): CacheEnvelope<T> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T, live: boolean) {
  if (typeof window === 'undefined') return;
  try {
    const env: CacheEnvelope<T> = { ts: Date.now(), data, live };
    window.sessionStorage.setItem(key, JSON.stringify(env));
  } catch {
    // ignore
  }
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 6500): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Fetches live GitHub Stars / Forks for the curated Open-Source Skill Leaderboard
 * in a SINGLE batched GitHub Search API call (1 request instead of 9, avoiding unauthenticated rate limits!).
 * Falls back cleanly to curated snapshot numbers if offline or rate-limited.
 */
export async function fetchSkillLeaderboard(force = false): Promise<{
  items: LiveSkillRankItem[];
  live: boolean;
}> {
  const cacheKey = 'mmxdev:lab:skill-leaderboard:v3';
  if (!force) {
    const cached = readCache<LiveSkillRankItem[]>(cacheKey);
    if (cached) return { items: cached.data, live: cached.live };
  }

  let anyLive = false;
  const liveMap = new Map<
    string,
    { stars: number; forks: number; updatedAt?: string }
  >();

  try {
    const q = encodeURIComponent(
      OPEN_SOURCE_SKILL_REPOS.map((r) => `repo:${r.repo}`).join(' ')
    );
    const data = await fetchJsonWithTimeout<{
      items?: Array<{
        full_name: string;
        stargazers_count: number;
        forks_count: number;
        pushed_at?: string;
      }>;
    }>(`https://api.github.com/search/repositories?q=${q}&per_page=20`, 6500);

    for (const repo of data.items || []) {
      liveMap.set(repo.full_name.toLowerCase(), {
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        updatedAt: repo.pushed_at?.slice(0, 10),
      });
    }
    anyLive = liveMap.size > 0;
  } catch {
    // Graceful fallback to curated snapshot below
  }

  const results: LiveSkillRankItem[] = OPEN_SOURCE_SKILL_REPOS.map((entry) => {
    const hit = liveMap.get(entry.repo.toLowerCase());
    if (hit) {
      return {
        ...entry,
        stars: hit.stars,
        forks: hit.forks,
        updatedAt: hit.updatedAt,
        isLive: true,
      };
    }
    return {
      ...entry,
      stars: entry.fallbackStars,
      forks: entry.fallbackForks,
      isLive: false,
    };
  });

  const sorted = results.sort((a, b) => b.stars - a.stars);
  writeCache(cacheKey, sorted, anyLive);
  return { items: sorted, live: anyLive };
}

/**
 * 0. AIHOT Public API v1 (https://aihot.news — Open-source by KKKKhazix / 数字生命卡兹克)
 *    Personal non-commercial use is free, no API key required, CORS open (`*`).
 *    Always preserve AIHOT attribution & original/story links.
 */
export async function fetchAiHotTopics(force = false): Promise<{
  items: HotFeedItem[];
  live: boolean;
}> {
  const cacheKey = 'mmxdev:radar:aihot-topics:v1';
  if (!force) {
    const cached = readCache<HotFeedItem[]>(cacheKey);
    if (cached) return { items: cached.data, live: cached.live };
  }

  try {
    const res = await fetchJsonWithTimeout<{
      items?: Array<{
        rank?: number;
        id: string;
        title: string;
        source?: { name?: string };
        links?: { aihot?: string; original?: string; story?: string };
        sourceCount?: number;
        signalCount?: number;
        sourceNames?: string[];
        latestAt?: string;
      }>;
    }>('https://aihot.news/api/v1/hot-topics', 7500);

    const items: HotFeedItem[] = (res.items || []).map((t) => {
      const updatedTime = t.latestAt
        ? new Date(t.latestAt).toLocaleString('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '';
      return {
        id: `aihot-topic-${t.id}`,
        title: t.title,
        url: t.links?.original || t.links?.story || t.links?.aihot || 'https://aihot.news/hot',
        secondaryUrl: t.links?.story || t.links?.aihot,
        secondaryLabel: 'AIHOT 事件脉络',
        meta: `${t.source?.name || '多源聚合'}${t.sourceCount ? ` · ${t.sourceCount} 个信源追踪` : ''}${updatedTime ? ` · ${updatedTime}` : ''}`,
        scoreLabel: t.signalCount ? `🔥 ${t.signalCount} 信号` : `#${t.rank ?? ''}`,
        tags: (t.sourceNames || []).slice(0, 3),
        source: 'AIHOT',
      };
    });

    if (items.length > 0) {
      writeCache(cacheKey, items, true);
      return { items, live: true };
    }
  } catch {
    // fallback below
  }

  return {
    live: false,
    items: [
      {
        id: 'aihot-topic-fb',
        title: 'AIHOT 实时热点暂未连通，点击右上角刷新或直接访问 aihot.news',
        url: 'https://aihot.news/hot',
        meta: '数字生命卡兹克开源 AI 热点雷达 · https://github.com/KKKKhazix/AIHOT',
        scoreLabel: 'Offline',
        source: 'AIHOT',
      },
    ],
  };
}

export async function fetchAiHotDaily(force = false): Promise<{
  report: AiHotDailyReport | null;
  live: boolean;
}> {
  const cacheKey = 'mmxdev:radar:aihot-daily:v2';
  if (!force) {
    const cached = readCache<AiHotDailyReport | null>(cacheKey);
    if (cached) return { report: cached.data, live: cached.live };
  }

  try {
    const res = await fetchJsonWithTimeout<{
      report?: {
        date?: string;
        generatedAt?: string;
        lead?: string | { title?: string; leadParagraph?: string };
        links?: { aihot?: string };
        highlights?: Array<{
          id: string;
          title: string;
          summary?: string;
          source?: { name?: string };
          links?: { aihot?: string; original?: string };
        }>;
        sections?: Array<{
          label: string;
          items?: Array<{
            id: string;
            title: string;
            summary?: string;
            source?: { name?: string };
            links?: { aihot?: string; original?: string };
          }>;
        }>;
      };
    }>('https://aihot.news/api/v1/dailies/latest', 7500);

    const r = res.report;
    if (r && (r.highlights?.length || r.sections?.length || r.lead)) {
      const mapItem = (it: {
        id: string;
        title: string;
        summary?: string;
        source?: { name?: string };
        links?: { aihot?: string; original?: string };
      }): AiHotDailyItem => ({
        id: it.id,
        title: typeof it.title === 'string' ? it.title : '',
        summary: typeof it.summary === 'string' ? it.summary : '',
        sourceName: it.source?.name || 'AIHOT 精选',
        originalUrl: it.links?.original || it.links?.aihot || 'https://aihot.news/daily',
        aihotUrl: it.links?.aihot || 'https://aihot.news/daily',
      });

      const leadTitle =
        typeof r.lead === 'object' && r.lead !== null && typeof r.lead.title === 'string'
          ? r.lead.title
          : undefined;
      const leadParagraph =
        typeof r.lead === 'string'
          ? r.lead
          : typeof r.lead === 'object' && r.lead !== null && typeof r.lead.leadParagraph === 'string'
          ? r.lead.leadParagraph
          : undefined;

      const report: AiHotDailyReport = {
        date: r.date || new Date().toISOString().slice(0, 10),
        generatedAt: r.generatedAt,
        leadTitle,
        leadParagraph,
        reportUrl: r.links?.aihot || 'https://aihot.news/daily',
        highlights: (r.highlights || []).map(mapItem),
        sections: (r.sections || [])
          .filter((s) => s.items && s.items.length > 0)
          .map((s) => ({
            label: s.label,
            items: (s.items || []).map(mapItem),
          })),
      };

      writeCache(cacheKey, report, true);
      return { report, live: true };
    }
  } catch {
    // fallback below
  }

  return { report: null, live: false };
}

export async function fetchAiHotLatestItems(force = false): Promise<{
  items: HotFeedItem[];
  live: boolean;
}> {
  const cacheKey = 'mmxdev:radar:aihot-items:v1';
  if (!force) {
    const cached = readCache<HotFeedItem[]>(cacheKey);
    if (cached) return { items: cached.data, live: cached.live };
  }

  try {
    const res = await fetchJsonWithTimeout<{
      items?: Array<{
        id: string;
        title: string;
        summary?: string;
        reason?: string;
        score?: number;
        category?: string;
        publishedAt?: string;
        source?: { name?: string };
        links?: { aihot?: string; original?: string };
      }>;
    }>('https://aihot.news/api/v1/items?limit=14', 7500);

    const items: HotFeedItem[] = (res.items || []).map((it) => {
      const timeStr = it.publishedAt
        ? new Date(it.publishedAt).toLocaleString('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '';
      return {
        id: `aihot-item-${it.id}`,
        title: it.title,
        summary: it.summary || it.reason,
        url: it.links?.original || it.links?.aihot || 'https://aihot.news/',
        secondaryUrl: it.links?.aihot,
        secondaryLabel: 'AIHOT 详情',
        meta: `${it.source?.name || 'AIHOT'}${timeStr ? ` · ${timeStr}` : ''}`,
        scoreLabel: it.score ? `${it.score} 分` : '精选',
        tags: it.category ? [it.category] : undefined,
        source: 'AIHOT',
      };
    });

    if (items.length > 0) {
      writeCache(cacheKey, items, true);
      return { items, live: true };
    }
  } catch {
    // fallback below
  }

  return { live: false, items: [] };
}

/**
 * 1. Hacker News Official Firebase API (100% Free, No API Key, CORS-Open)
 */
export async function fetchHackerNewsTop(force = false): Promise<{
  items: HotFeedItem[];
  live: boolean;
}> {
  const cacheKey = 'mmxdev:lab:hn-top:v1';
  if (!force) {
    const cached = readCache<HotFeedItem[]>(cacheKey);
    if (cached) return { items: cached.data, live: cached.live };
  }

  try {
    const ids = await fetchJsonWithTimeout<number[]>(
      'https://hacker-news.firebaseio.com/v0/topstories.json',
      6000
    );
    const topIds = ids.slice(0, 12);
    const stories = await Promise.all(
      topIds.map((id) =>
        fetchJsonWithTimeout<{
          id: number;
          title?: string;
          url?: string;
          score?: number;
          by?: string;
          descendants?: number;
        }>(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, 5500).catch(() => null)
      )
    );

    const items: HotFeedItem[] = stories
      .filter((s): s is NonNullable<typeof s> => Boolean(s && s.title))
      .map((s) => {
        let host = 'news.ycombinator.com';
        try {
          if (s.url) host = new URL(s.url).hostname.replace(/^www\./, '');
        } catch {
          // ignore
        }
        return {
          id: `hn-${s.id}`,
          title: s.title || '',
          url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
          meta: `${host} · by ${s.by || 'anon'} · ${s.descendants ?? 0} 评论`,
          scoreLabel: `${s.score ?? 0} pts`,
          source: 'Hacker News',
        };
      });

    if (items.length > 0) {
      writeCache(cacheKey, items, true);
      return { items, live: true };
    }
  } catch {
    // fallback below
  }

  return {
    live: false,
    items: [
      {
        id: 'hn-fb-1',
        title: 'Show HN: Open-source local-first Agent Skill & MCP manager',
        url: 'https://news.ycombinator.com/',
        meta: '离线兜底快照 · 点击刷新重连 Hacker News Firebase API',
        scoreLabel: 'Offline',
        source: 'Hacker News',
      },
    ],
  };
}

/**
 * 2. GitHub Public Search API (Free, CORS-Open) — Live AI/Agent/Frontend Trending Repos
 */
export type GitHubRadarTopic = 'ai-agents' | 'frontend-creative' | 'skills-mcp';

export async function fetchGitHubHotRepos(
  topic: GitHubRadarTopic = 'ai-agents',
  force = false
): Promise<{ items: HotFeedItem[]; live: boolean }> {
  const cacheKey = `mmxdev:lab:gh-${topic}:v1`;
  if (!force) {
    const cached = readCache<HotFeedItem[]>(cacheKey);
    if (cached) return { items: cached.data, live: cached.live };
  }

  const queryMap: Record<GitHubRadarTopic, string> = {
    'ai-agents': 'topic:ai-agent stars:>500',
    'skills-mcp': '(claude-code OR mcp-server OR agent-skills) stars:>300',
    'frontend-creative': '(webgl OR threejs OR creative-coding OR react-bits) stars:>500',
  };

  try {
    const q = encodeURIComponent(queryMap[topic]);
    const res = await fetchJsonWithTimeout<{
      items?: Array<{
        id: number;
        full_name: string;
        html_url: string;
        description: string | null;
        stargazers_count: number;
        language: string | null;
        topics?: string[];
      }>;
    }>(
      `https://api.github.com/search/repositories?q=${q}&sort=updated&order=desc&per_page=10`,
      6500
    );

    const items: HotFeedItem[] = (res.items || []).map((repo) => ({
      id: `gh-${repo.id}`,
      title: repo.full_name,
      url: repo.html_url,
      meta: `${repo.language || 'Code'} · ${repo.description || '开源仓库'}`,
      scoreLabel: `★ ${repo.stargazers_count >= 1000 ? `${(repo.stargazers_count / 1000).toFixed(1)}k` : repo.stargazers_count}`,
      tags: (repo.topics || []).slice(0, 3),
      source: 'GitHub',
    }));

    if (items.length > 0) {
      writeCache(cacheKey, items, true);
      return { items, live: true };
    }
  } catch {
    // fallback below
  }

  return {
    live: false,
    items: [
      {
        id: 'gh-fb-1',
        title: 'anthropics/skills',
        url: 'https://github.com/anthropics/skills',
        meta: 'Python / Markdown · Anthropic 官方开源 Agent Skills 仓库（当前为兜底展示）',
        scoreLabel: '★ 46k+',
        source: 'GitHub',
      },
      {
        id: 'gh-fb-2',
        title: 'shuding/cobe',
        url: 'https://github.com/shuding/cobe',
        meta: 'JavaScript · 5KB WebGL dot globe（本站实验室同款）',
        scoreLabel: '★ 10k+',
        source: 'GitHub',
      },
    ],
  };
}

/**
 * 3. Dev.to Public API (100% Free, No API Key, CORS-Open)
 */
export async function fetchDevToHot(
  tag: '' | 'ai' | 'react' | 'webdev' = '',
  force = false
): Promise<{ items: HotFeedItem[]; live: boolean }> {
  const cacheKey = `mmxdev:lab:devto-${tag || 'all'}:v1`;
  if (!force) {
    const cached = readCache<HotFeedItem[]>(cacheKey);
    if (cached) return { items: cached.data, live: cached.live };
  }

  try {
    const tagParam = tag ? `&tag=${encodeURIComponent(tag)}` : '';
    const list = await fetchJsonWithTimeout<
      Array<{
        id: number;
        title: string;
        url: string;
        public_reactions_count: number;
        reading_time_minutes: number;
        tag_list: string[];
        user?: { name?: string };
      }>
    >(`https://dev.to/api/articles?top=7&per_page=10${tagParam}`, 6500);

    const items: HotFeedItem[] = list.map((a) => ({
      id: `devto-${a.id}`,
      title: a.title,
      url: a.url,
      meta: `${a.user?.name || 'Dev'} · 约 ${a.reading_time_minutes} 分钟阅读`,
      scoreLabel: `♥ ${a.public_reactions_count}`,
      tags: (a.tag_list || []).slice(0, 3),
      source: 'Dev.to',
    }));

    if (items.length > 0) {
      writeCache(cacheKey, items, true);
      return { items, live: true };
    }
  } catch {
    // fallback below
  }

  return {
    live: false,
    items: [
      {
        id: 'devto-fb-1',
        title: 'Dev.to 实时热文连接超时，点击刷新按钮重试',
        url: 'https://dev.to/',
        meta: 'Dev.to Public API · 免费开源技术社区',
        scoreLabel: 'Offline',
        source: 'Dev.to',
      },
    ],
  };
}

/**
 * 4. Optional Custom DailyHotApi / NewsNow Endpoint (self-hosted Chinese Hot Feed adapter)
 */
const CUSTOM_HOT_API_KEY = 'mmxdev:lab:custom-hot-api';

export function getSavedCustomHotApi(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(CUSTOM_HOT_API_KEY) || '';
  } catch {
    return '';
  }
}

export function saveCustomHotApi(url: string) {
  if (typeof window === 'undefined') return;
  try {
    const clean = url.trim().replace(/\/+$/, '');
    if (clean) window.localStorage.setItem(CUSTOM_HOT_API_KEY, clean);
    else window.localStorage.removeItem(CUSTOM_HOT_API_KEY);
  } catch {
    // ignore
  }
}

export async function fetchCustomDailyHot(
  baseUrl: string,
  board: string
): Promise<{ items: HotFeedItem[]; live: boolean; error?: string }> {
  const clean = baseUrl.trim().replace(/\/+$/, '');
  if (!clean) {
    return { items: [], live: false, error: '尚未配置 DailyHotApi 地址' };
  }
  try {
    const res = await fetchJsonWithTimeout<{
      data?: Array<{
        id?: string | number;
        title?: string;
        url?: string;
        mobileUrl?: string;
        hot?: number | string;
        author?: string;
      }>;
    }>(`${clean}/${board}`, 7000);

    const items: HotFeedItem[] = (res.data || []).slice(0, 12).map((d, idx) => ({
      id: `custom-${board}-${d.id ?? idx}`,
      title: d.title || '未命名热点',
      url: d.url || d.mobileUrl || clean,
      meta: `${board.toUpperCase()}${d.author ? ` · ${d.author}` : ''}`,
      scoreLabel: d.hot ? String(d.hot) : `#${idx + 1}`,
      source: 'DailyHotApi',
    }));

    return { items, live: items.length > 0 };
  } catch (err) {
    return {
      items: [],
      live: false,
      error: `请求失败（请确认接口允许 CORS）：${err instanceof Error ? err.message : '未知错误'}`,
    };
  }
}
