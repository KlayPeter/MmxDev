export type PersonalSkillCategory = 'UI 设计' | '工程规范' | '论文与办公' | '元技能';

export interface PersonalSkillItem {
  id: string;
  name: string;
  category: PersonalSkillCategory;
  summary: string;
  platforms: string[];
  triggerExample: string;
  sourcePath: string;
  highlight?: boolean;
}

export interface OpenSourceSkillRepo {
  id: string;
  repo: string; // owner/repo
  displayName: string;
  author: string;
  category: '官方标杆' | '工程工作流' | 'UI 与设计' | '社区聚合' | '个人自研';
  summary: string;
  installCmd: string;
  verifiedNote: string;
  fallbackStars: number;
  fallbackForks: number;
  featuredSkill?: string;
}

export const MY_INSTALLED_SKILLS: PersonalSkillItem[] = [
  {
    id: 'ui-ux-pro-max',
    name: 'ui-ux-pro-max',
    category: 'UI 设计',
    summary: '内置 79 种视觉风格、192 套行业配色、74 组字体搭配与 119 条 UX 规范，消除 AI 生成界面的千篇一律感。',
    platforms: ['Antigravity', 'Claude Code', 'Cursor'],
    triggerExample: '为我的个人站生成瑞士建筑网格 Design System 与暗黑模式规范',
    sourcePath: '~/.agents/skills/ui-ux-pro-max',
    highlight: true,
  },
  {
    id: 'modern-web-guidance',
    name: 'modern-web-guidance',
    category: '工程规范',
    summary: '实时检索最新 Baseline Web 平台标准（原生 Dialog、Popover、Sanitizer API、color-scheme、降级策略）。',
    platforms: ['Antigravity', 'Plugin'],
    triggerExample: '按最新 Web 规范实现支持 light-dismiss 与降级策略的弹窗与暗黑切换',
    sourcePath: 'modern-web-guidance-plugin',
    highlight: true,
  },
  {
    id: 'chinese-latex-thesis',
    name: 'chinese-latex-thesis',
    category: '论文与办公',
    summary: '专门适配惠州学院本科毕业论文模板（thesis-cls-Miya.cls）的中文 LaTeX 撰写、TikZ 流程图与编译排错技能。',
    platforms: ['Claude Code'],
    triggerExample: '帮我用惠州学院 LaTeX 模板生成系统架构 TikZ 图并修复 BibTeX 编译警告',
    sourcePath: '~/.claude/skills/chinese-latex-thesis',
    highlight: true,
  },
  {
    id: 'ppt-master',
    name: 'ppt-master',
    category: '论文与办公',
    summary: 'AI 驱动的多角色协作演示文稿生成系统，支持将 PDF / Markdown / URL 转为高质感 SVG 页面并导出 PPTX。',
    platforms: ['Claude Code', 'Local'],
    triggerExample: '把这份项目复盘 Markdown 转成 12 页答辩风格 PPTX',
    sourcePath: 'F:/skills/ppt-master',
  },
  {
    id: 'ui-styling',
    name: 'ui-styling',
    category: 'UI 设计',
    summary: '专注 Tailwind CSS、shadcn/ui 与无障碍交互组件（Dialog / Dropdown / Form / Dark Mode）的高一致性实现规范。',
    platforms: ['Antigravity', 'Cursor'],
    triggerExample: '统一卡片层级、边框色阶与暗黑模式对比度',
    sourcePath: '~/.agents/skills/ui-styling',
  },
  {
    id: 'design-system',
    name: 'design-system',
    category: 'UI 设计',
    summary: '三层 Design Token 架构（Primitive → Semantic → Component）、间距与排版比例标尺与组件规格文档。',
    platforms: ['Antigravity'],
    triggerExample: '梳理项目的 CSS 变量 Token 体系与排版标尺',
    sourcePath: '~/.agents/skills/design-system',
  },
  {
    id: 'design',
    name: 'design',
    category: 'UI 设计',
    summary: '覆盖品牌视觉、Logo、Banner、SVG 图标与社媒配图的综合视觉设计技能包。',
    platforms: ['Antigravity'],
    triggerExample: '为开源项目设计一套极简几何 Logo 与社媒分享封面',
    sourcePath: '~/.agents/skills/design',
  },
  {
    id: 'slides',
    name: 'slides',
    category: 'UI 设计',
    summary: '用 HTML + Chart.js + Design Tokens 快速制作交互式网页演示幻灯片。',
    platforms: ['Antigravity'],
    triggerExample: '做一个带交互数据图表的 HTML 技术分享 Slides',
    sourcePath: '~/.agents/skills/slides',
  },
  {
    id: 'pdf-to-ppt',
    name: 'pdf-to-ppt',
    category: '论文与办公',
    summary: '将学术论文、调研报告 PDF 无损抽取图文布局并转为可编辑 PPTX 演示稿。',
    platforms: ['Claude Code'],
    triggerExample: '把这篇 PDF 论文拆成可编辑的汇报 PPT',
    sourcePath: '~/.claude/skills/pdf-to-ppt',
  },
  {
    id: 'meeting-summary',
    name: '会议总结助手',
    category: '论文与办公',
    summary: '解析真实语音转写或群聊讨论记录，自动提炼决议事项、待办分工与风险点。',
    platforms: ['Claude Code'],
    triggerExample: '根据这段带说话人标识的会议转写生成结构化纪要',
    sourcePath: '~/.claude/skills/会议总结助手',
  },
  {
    id: 'skill-creator',
    name: 'skill-creator',
    category: '元技能',
    summary: '用来把个人工作流、项目规范与脚本封装成可复用 `SKILL.md` 技能包的元技能。',
    platforms: ['Claude Code', 'Anthropic Official'],
    triggerExample: '把我这套前端代码审查流程打包成一个标准 SKILL.md',
    sourcePath: '~/.claude/skills/skill-creator',
  },
  {
    id: 'brand-banner',
    name: 'brand & banner-design',
    category: 'UI 设计',
    summary: '保持个人品牌语调与视觉一致性，快速生成 GitHub README / 网站 Hero / 社媒横幅。',
    platforms: ['Antigravity'],
    triggerExample: '按 MMX.dev 暖纸与信号橙风格设计一张 GitHub 仓库横幅',
    sourcePath: '~/.agents/skills/brand',
  },
];

export const OPEN_SOURCE_SKILL_REPOS: OpenSourceSkillRepo[] = [
  {
    id: 'anthropics-skills',
    repo: 'anthropics/skills',
    displayName: 'Anthropic Official Skills',
    author: 'Anthropic',
    category: '官方标杆',
    summary: 'Anthropic 官方开源的生产级 Agent Skill 范本库，涵盖 frontend-design、mcp-builder、doc-coauthoring 与 skill-creator。',
    installCmd: 'npx skills add anthropics/skills',
    verifiedNote: '官方源码仓库',
    fallbackStars: 46800,
    fallbackForks: 4200,
    featuredSkill: 'frontend-design',
  },
  {
    id: 'obra-superpowers',
    repo: 'obra/superpowers',
    displayName: 'Superpowers',
    author: 'Jesse Vincent',
    category: '工程工作流',
    summary: '把 AI 编码升级为纪律化软件工程工作流：头脑风暴 → 架构计划 → TDD → 系统化 Debug → 子代理评审。',
    installCmd: 'npx skills add obra/superpowers',
    verifiedNote: '社区高星标杆',
    fallbackStars: 38200,
    fallbackForks: 2900,
    featuredSkill: 'systematic-debugging',
  },
  {
    id: 'ui-ux-pro-max-skill',
    repo: 'nextlevelbuilder/ui-ux-pro-max-skill',
    displayName: 'UI/UX Pro Max Skill',
    author: 'nextlevelbuilder',
    category: 'UI 与设计',
    summary: '前端设计工程天花板级 Skill，内置可检索配色、排版、风格推理与栈专属 UI 规范（本站设计同款工具）。',
    installCmd: 'npx skills add nextlevelbuilder/ui-ux-pro-max-skill',
    verifiedNote: '本机已安装验证',
    fallbackStars: 24500,
    fallbackForks: 2100,
    featuredSkill: 'ui-ux-pro-max',
  },
  {
    id: 'awesome-claude-skills',
    repo: 'ComposioHQ/awesome-claude-skills',
    displayName: 'Awesome Claude Skills',
    author: 'ComposioHQ',
    category: '社区聚合',
    summary: '按开发、数据、安全、自动化与内容创作维度持续维护的开源 Agent Skills 精选索引目录。',
    installCmd: 'git clone https://github.com/ComposioHQ/awesome-claude-skills',
    verifiedNote: '开源目录清单',
    fallbackStars: 19400,
    fallbackForks: 1650,
    featuredSkill: 'curated-directory',
  },
  {
    id: 'mattpocock-skills',
    repo: 'mattpocock/skills',
    displayName: 'Matt Pocock Engineering Skills',
    author: 'Matt Pocock',
    category: '工程工作流',
    summary: 'TypeScript 专家开源的小巧可组合实战技能集，主打需求对齐、测试驱动开发（TDD）与领域建模。',
    installCmd: 'npx skills add mattpocock/skills',
    verifiedNote: '知名作者开源',
    fallbackStars: 15800,
    fallbackForks: 920,
    featuredSkill: 'tdd-workflow',
  },
  {
    id: 'karpathy-skills',
    repo: 'multica-ai/andrej-karpathy-skills',
    displayName: 'Karpathy Coding Principles',
    author: 'multica-ai',
    category: '工程工作流',
    summary: '将 Andrej Karpathy 的核心 AI 编程原则（先思考、克制修改、外科手术式改动、目标验证）凝练成极简 Skill。',
    installCmd: 'npx skills add multica-ai/andrej-karpathy-skills',
    verifiedNote: '极简规则文件',
    fallbackStars: 14200,
    fallbackForks: 1100,
    featuredSkill: 'karpathy-guidelines',
  },
  {
    id: 'voltagent-skills',
    repo: 'VoltAgent/claude-code-skills',
    displayName: 'VoltAgent Production Skills',
    author: 'VoltAgent',
    category: '社区聚合',
    summary: '聚合官方及 Supabase、Stripe、Cloudflare 等顶级工程团队维护的生产级 Agent Skills 合集。',
    installCmd: 'npx skills add VoltAgent/claude-code-skills',
    verifiedNote: '团队级 Skill 集合',
    fallbackStars: 12900,
    fallbackForks: 980,
    featuredSkill: 'production-stack',
  },
  {
    id: 'garrytan-gstack',
    repo: 'garrytan/gstack',
    displayName: 'gstack (YC Review & QA)',
    author: 'Garry Tan',
    category: '工程工作流',
    summary: 'YC 团队开源的工程协作 Skill 套件，强调严格代码审查、QA 自动化验证与破坏性操作防护。',
    installCmd: 'npx skills add garrytan/gstack',
    verifiedNote: 'YC 团队开源',
    fallbackStars: 11600,
    fallbackForks: 840,
    featuredSkill: 'code-review-qa',
  },
  {
    id: 'control-yours-skills',
    repo: 'KlayPeter/control-yours-skills',
    displayName: 'Control Your Skills (个人开源)',
    author: 'KlayPeter',
    category: '个人自研',
    summary: '我自研的本地优先桌面 Skill 管理器（Electron + Next.js + SQLite），支持导入 ZIP / GitHub 仓库审查安装与多端工作区扫描。',
    installCmd: 'git clone https://github.com/KlayPeter/control-yours-skills',
    verifiedNote: '本人自研开源',
    fallbackStars: 12,
    fallbackForks: 2,
    featuredSkill: 'desktop-manager',
  },
];

export const SKILL_MARKET_DIRECTORIES = [
  { name: 'Skills.sh', url: 'https://skills.sh/', desc: 'Vercel 开源 CLI 分发目录与热度榜' },
  { name: 'SkillsMP', url: 'https://skillsmp.com/', desc: '50,000+ 跨平台 Skill 聚合市场' },
  { name: 'Smithery.ai', url: 'https://smithery.ai/', desc: '展示 GitHub Stars 与安装激活量' },
  { name: 'Skill Leaderboard', url: 'https://skillleaderboard.com/', desc: '按领域分类的独立开源 Skill 榜' },
  { name: 'AgenticSkills', url: 'https://agenticskills.io/', desc: '开源验证技能目录索引' },
];
