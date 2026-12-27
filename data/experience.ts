import { ExperienceItem } from '../types';

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-1',
    org: '独立全栈 & AI 应用实践',
    role: '产品设计与全栈开发 · 面试麦 / MinkeyCloud / MmxDev',
    period: '2025 — 现在',
    summary: '专注 Next.js、React、Vue 3 与 LLM/Agent 集成，独立完成多个从想法到上线的完整产品。',
    badge: 'Active',
  },
  {
    id: 'exp-2',
    org: 'FRE123 开源导航平台',
    role: '核心前端贡献者 · GitHub 600+ Stars',
    period: '2025',
    summary: '负责后台管理系统与部分前台交互，完成拖拽排序、三层实时预览配置与 Docker 镜像瘦身。',
    url: 'https://github.com/fre123-com/fre123-nav',
  },
  {
    id: 'exp-3',
    org: 'MetaSo CMS 内容管理系统',
    role: '团队实训 · 前端整体负责人',
    period: '2024 — 2025',
    summary: '基于 Vue 3 + TS + Pinia 负责权限路由、多编辑器按需加载及模块化前端工程架构。',
  },
  {
    id: 'exp-4',
    org: '惠州学院 · 软件工程本科',
    role: '主修前端工程化、计算机网络与软件系统设计',
    period: '2022 — 2026',
    summary: '期间搭建并长期维护 Hexo 主博客与 VuePress 学习知识库，持续公开输出技术沉淀。',
  },
];

export const LEGACY_SITES = [
  {
    id: 'legacy-hexo',
    name: '密码箱的个人博客',
    stack: 'Hexo + Butterfly + GitHub Pages',
    repoUrl: 'https://github.com/KlayPeter/KlayPeter.github.io',
    liveUrl: 'https://klaypeter.github.io/',
    noteSlug: 'archive-hexo-blog',
    metrics: '14 篇长文 · 自建图床',
    summary: '第一代主博客，记录云服务器部署、图床搭建、DeepSeek 部署与前端实战复盘。',
  },
  {
    id: 'legacy-vuepress',
    name: 'Learning Share 学习知识库',
    stack: 'VuePress 2 + Vite + Theme Hope',
    repoUrl: 'https://github.com/KlayPeter/learning-share',
    liveUrl: 'https://klaypeter.github.io/learning-share/',
    noteSlug: 'archive-vuepress-learning-share',
    metrics: '4 大板块 · 40+ 篇结构化文档',
    summary: '体系化前端知识库，涵盖 React 专题、工程化工具、CSS 动画、面试题库与浏览器读书笔记。',
  },
];

export const PROFILE_META = {
  name: '麦旻轩',
  handle: 'MMX.dev',
  githubHandle: 'KlayPeter',
  githubUrl: 'https://github.com/KlayPeter',
  email: 'kt_mmxyy2377@qq.com',
  phone: '13025593963',
  resumeUrl:
    'https://asset-mai.oss-cn-beijing.aliyuncs.com/user-resumes/%E9%BA%A6%E6%97%BB%E8%BD%A9%E7%9A%84%E4%B8%AA%E4%BA%BA%E7%AE%80%E5%8E%86-v7.pdf',
  location: '中国 · 广东惠州',
  coordinates: '23.1118° N 114.4162° E',
  statusText: '2026 应届生 · 开放前端 / AI 应用 / 全栈机会',
};
