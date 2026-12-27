import { Article } from '../types';
import { estimateReadingMinutes, parseFrontmatter } from '../utils/frontmatter';
import { AI_SKILLS } from './aiSkills';

import hexoArchiveRaw from '../content/notes/archive-hexo-blog.md?raw';
import vuepressArchiveRaw from '../content/notes/archive-vuepress-learning-share.md?raw';

function buildArticleFromMarkdown(
  id: string,
  slug: string,
  raw: string,
  thumbVariant: Article['thumbVariant']
): Article {
  const { data, content } = parseFrontmatter(raw);
  const date = typeof data.date === 'string' ? data.date : '2025-12-01';
  const tags = Array.isArray(data.tags) ? data.tags : [];
  return {
    id,
    slug,
    title: typeof data.title === 'string' ? data.title : slug,
    summary: typeof data.summary === 'string' ? data.summary : '',
    date,
    year: date.slice(0, 4),
    category: typeof data.category === 'string' ? data.category : '建站经验',
    tags,
    content,
    readingMinutes: estimateReadingMinutes(content),
    repoUrl: typeof data.repoUrl === 'string' ? data.repoUrl : undefined,
    liveUrl: typeof data.liveUrl === 'string' ? data.liveUrl : undefined,
    localPath: typeof data.localPath === 'string' ? data.localPath : undefined,
    isArchive: true,
    isMock: false,
    thumbVariant,
  };
}

const ARCHIVE_ARTICLES: Article[] = [
  buildArticleFromMarkdown(
    'archive-vuepress',
    'archive-vuepress-learning-share',
    vuepressArchiveRaw,
    'grid'
  ),
  buildArticleFromMarkdown(
    'archive-hexo',
    'archive-hexo-blog',
    hexoArchiveRaw,
    'dots'
  ),
];

const AI_ESSAY_ARTICLES: Article[] = AI_SKILLS.slice(0, 2).map((item, index) => {
  const date = index === 0 ? '2026-03-01' : '2026-02-20';
  return {
    id: `ai-${item.id}`,
    slug: item.id,
    title: item.title,
    summary: item.summary,
    date,
    year: date.slice(0, 4),
    category: 'AI 工程',
    tags: item.badges,
    content: item.content,
    readingMinutes: estimateReadingMinutes(item.content),
    isArchive: false,
    isMock: false,
    thumbVariant: index === 0 ? 'prism' : 'rings',
  };
});

const MOCK_ARTICLES: Article[] = [
  {
    id: 'mock-arch-redesign',
    slug: 'mmxdev-architectural-redesign',
    title: '把个人站做成一张精密的建筑图纸：MmxDev 2.0 设计笔记',
    summary:
      '【Mock 示例文章】从传统作品集转向「建筑虚线网格 + 悬浮 Dock + 随手记 + 互动实验室」的设计思考，以及为什么我决定保留旧博客并做统一收口。',
    date: '2026-12-20',
    year: '2026',
    category: '设计工程',
    tags: ['Design Engineering', 'Tailwind', '微交互', 'Mock'],
    readingMinutes: 4,
    isMock: true,
    thumbVariant: 'blocks',
    content: `> 这是一篇预置的 **Mock 示例长文**，用来展示文章排版、目录大纲（TOC）、代码高亮与引用块效果，你随时可以在 \`data/articles.ts\` 替换为自己的真实文章，或通过右上角「新建草稿」直接写。

## 为什么推倒重做第三代个人站？

过去两年我折腾过 Hugo、Hexo + Butterfly 和 VuePress 2 + Theme Hope，每套静态站都给我留下了非常扎实的工程经验。但随着项目越来越多、想法越来越杂，一个很真实的痛点冒了出来：

- **写一句话的成本太高**：只想记下调完一个 Bug 的灵感，却要切目录、跑 \`hexo new\`、\`hexo g && hexo d\`。
- **作品集与内容割裂**：别人点进作品集看不见我的日常思考，点进博客又看不见我做的交互作品。
- **缺一块「玩具试验田」**：每次看到好玩的 Canvas、3D 投影或 AI 微交互，都想马上放进自己的站里把玩。

## 建筑网格语言与克制的微交互

新版 \`MmxDev\` 借鉴了瑞士平面网格与精密制图美学：

1. **暖纸白与深焙黑**：避开刺眼的纯白 \`#fff\` 与冷黑 \`#000\`，采用暖纸色调 \`#fcfcfb\` 与暖黑 \`#0f0d0a\`，长时间阅读不累眼。
2. **信号橙点缀**：克制地使用一抹高饱和信号橙（\`#d55c13\`）标注当前焦点、取景框角标与外链。
3. **前端先行、存储解耦**：所有随手记、本地草稿与新增影像均通过统一的 \`ContentRepository\` 抽象层读写：

\`\`\`ts
export interface ContentRepository {
  getMemos(): Memo[];
  saveMemo(memo: Omit<Memo, 'id' | 'createdAt'>): Memo;
  // 后续接 Express / NestJS / Supabase 时，只需替换实现类
}
\`\`\`

## 下一步迭代路线

- 接入自建后端（复用 \`mmx-blog-api\` 或部署轻量化 Edge API），实现多端同步随手记。
- 在 **实验室 Lab** 持续塞入 WebGPU Shader、AI 实时对话卡片等新奇实验。
- 用真实摄影作品与桌面实拍逐步替换 **影像** 板块里的 Mock 素材。`,
  },
  {
    id: 'mock-streaming-ui',
    slug: 'sse-streaming-ux-patterns',
    title: 'AI 流式对话界面的体验打磨：从 SSE 断流处理到视觉节奏',
    summary:
      '【Mock 示例文章】结合开发「面试麦」时的实战踩坑，拆解前端处理大模型流式输出时的自动滚动锁、Markdown 增量渲染与优雅降级策略。',
    date: '2026-08-14',
    year: '2026',
    category: 'AI 工程',
    tags: ['SSE', 'React', 'LLM', 'UX', 'Mock'],
    readingMinutes: 5,
    isMock: true,
    thumbVariant: 'waves',
    content: `> 本篇为 **Mock 示例文章**，后续可替换为你最新的 AI 前端工程总结。

## 流式体验的三个隐蔽痛点

很多 AI 应用在 Demo 阶段看起来很流畅，但真给用户用时往往会遇到三个影响手感的细节问题：

### 1. 强制滚到底部与用户上翻打架
当 AI 正在高速吐字时，如果用户主动向上滑动回看上面的代码，粗暴的 \`scrollIntoView\` 会把屏幕强行拉回底部，体验非常恼人。

**解法**：监听容器 \`scroll\` 事件，记录 \`isNearBottom\` 状态（距离底部 \`< 64px\`），仅当用户停留在底部附近时才跟随滚动。

### 2. 未闭合 Markdown 代码块闪烁
流式分片常常会在 \`\`\`typescript 还没闭合时到达。如果直接整段重渲染，整个页面高度会剧烈抖动。

\`\`\`ts
function patchUnclosedFence(md: string): string {
  const fences = md.match(/\`\`\`/g);
  if (fences && fences.length % 2 !== 0) {
    return md + '\\n\`\`\`';
  }
  return md;
}
\`\`\`

### 3. 给等待过程一点「呼吸感」
技术上响应首字节（TTFB）可能需要 1.5 秒，在空白期给出清晰的阶段提示（如「分析简历上下文 → 生成追问要点」），体感速度能直接快上一倍。`,
  },
  {
    id: 'mock-frontend-perf',
    slug: 'halftone-and-canvas-60fps',
    title: '用纯 Canvas 写出 60fps 交互式半调点阵与 3D 线框投影',
    summary:
      '【Mock 示例文章】不引入上百 KB 图形重库，如何借助 DPR 缩放、离屏采样与正交/透视投影矩阵，在浏览器里做出轻盈顺滑的互动视觉组件。',
    date: '2025-11-06',
    year: '2025',
    category: '创意编码',
    tags: ['Canvas', '3D 投影', '性能优化', 'Mock'],
    readingMinutes: 4,
    isMock: true,
    thumbVariant: 'dots',
    content: `> 本篇为 **Mock 示例文章**，对应本站 **首页点阵肖像** 与 **实验室 Lab** 里的实际交互组件。

## 轻量化创意编码的核心原则

个人主页最怕为了炫技引入 800KB 的 3D 依赖包，结果首屏白屏 3 秒、手机端发烫掉帧。

对于点阵肖像、几何体线框投影这类风格化效果，手写不到 150 行 TypeScript + HTML5 Canvas 就能做到：

- **零额外依赖**：打包体积几乎为零。
- **尊重系统偏好**：通过 \`prefers-reduced-motion: reduce\` 自动降级为静态高质感渲染。
- **离屏计算 + 弹簧插值**：鼠标靠近时对附近采样点施加排斥势场，离开后用阻尼系数 \`0.12\` 丝滑回弹。

\`\`\`ts
// 简化的 3D 透视投影公式
const fov = 320;
const scale = fov / (fov + z + cameraDistance);
const screenX = cx + x * scale;
const screenY = cy + y * scale;
\`\`\`

你可以直接点底部 Dock 里的 **实验室** 亲自拖拽、调参数体验！`,
  },
];

export const BUILTIN_ARTICLES: Article[] = [
  ...MOCK_ARTICLES,
  ...AI_ESSAY_ARTICLES,
  ...ARCHIVE_ARTICLES,
].sort((a, b) => (a.date < b.date ? 1 : -1));
