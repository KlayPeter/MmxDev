export type PersonalSkillCategory =
  | '本人自研'
  | 'UI 设计'
  | '工程规范'
  | '论文与办公'
  | '元技能';

export interface PersonalSkillItem {
  id: string;
  name: string;
  category: PersonalSkillCategory;
  summary: string;
  platforms: string[];
  /** Real upstream GitHub repo slug (e.g. `KlayPeter/peter-skills`) if open-source */
  repo?: string;
  /** Direct clickable URL to the real GitHub repository or documentation */
  repoUrl?: string;
  /** Real CLI installation command (only present for installable open-source skills) */
  installCmd?: string;
  /** Human-readable origin label shown on the card */
  sourceLabel: string;
  /** True for private/local custom skills not published to a public repo */
  isLocalCustom?: boolean;
  /** Real local workspace path or plugin identifier */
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
  // === 本人开源：KlayPeter/peter-skills（6 大核心自研技能） ===
  {
    id: 'run-ai-native-sdlc',
    name: 'run-ai-native-sdlc',
    category: '本人自研',
    summary:
      '可审计的 AI 原生软件研发六阶段闭环（intent → spec → plan → 代码 → test-report → release → incident），内置多智能体交接、独立验证与人工授权闸门。',
    platforms: ['Claude Code', 'Codex', 'Cursor'],
    repo: 'KlayPeter/peter-skills',
    repoUrl: 'https://github.com/KlayPeter/peter-skills',
    installCmd: 'npx skills add https://github.com/KlayPeter/peter-skills',
    sourceLabel: '本人开源 · peter-skills',
    sourcePath: 'KlayPeter/peter-skills/ai/run-ai-native-sdlc',
    highlight: true,
  },
  {
    id: 'peter-writer',
    name: 'peter-writer',
    category: '本人自研',
    summary:
      '沉浸式公众号长文写作引擎（原 khazix-writer 定制），产出真诚口语化、有个人观察视角与强叙事节奏的深度长文。',
    platforms: ['Claude Code', 'Codex', 'Cursor'],
    repo: 'KlayPeter/peter-skills',
    repoUrl: 'https://github.com/KlayPeter/peter-skills',
    installCmd: 'npx skills add https://github.com/KlayPeter/peter-skills',
    sourceLabel: '本人开源 · peter-skills',
    sourcePath: 'KlayPeter/peter-skills/writer/peter-writer',
    highlight: true,
  },
  {
    id: 'peter-design',
    name: 'peter-design',
    category: '本人自研',
    summary:
      '微信公众号排版引擎（原 gzh-design 定制），将 Markdown 一键转为可直接粘贴进公众号编辑器的多主题精美 HTML，代码高亮与卡片零丢失。',
    platforms: ['Claude Code', 'Codex', 'Cursor'],
    repo: 'KlayPeter/peter-skills',
    repoUrl: 'https://github.com/KlayPeter/peter-skills',
    installCmd: 'npx skills add https://github.com/KlayPeter/peter-skills',
    sourceLabel: '本人开源 · peter-skills',
    sourcePath: 'KlayPeter/peter-skills/writer/peter-design',
    highlight: true,
  },
  {
    id: 'ai-knowledge-writer',
    name: 'ai-knowledge-writer',
    category: '本人自研',
    summary:
      '一体化 AI 知识与短文创作节点，整合找选题、叙事编排与多模式输出，适合写 AI 工具评测、科普教程与观点文章。',
    platforms: ['Claude Code', 'Cursor'],
    repo: 'KlayPeter/peter-skills',
    repoUrl: 'https://github.com/KlayPeter/peter-skills',
    installCmd: 'npx skills add https://github.com/KlayPeter/peter-skills',
    sourceLabel: '本人开源 · peter-skills',
    sourcePath: 'KlayPeter/peter-skills/writer/ai-knowledge-writer',
  },
  {
    id: 'story-circle-editor',
    name: 'story-circle-editor',
    category: '本人自研',
    summary:
      '基于丹·哈蒙「故事圆环（Story Circle）」八步叙事法的文章诊断与润色引擎，让技术教程或工具评测也具备强可读性。',
    platforms: ['Claude Code', 'Cursor'],
    repo: 'KlayPeter/peter-skills',
    repoUrl: 'https://github.com/KlayPeter/peter-skills',
    installCmd: 'npx skills add https://github.com/KlayPeter/peter-skills',
    sourceLabel: '本人开源 · peter-skills',
    sourcePath: 'KlayPeter/peter-skills/writer/story-circle-editor',
  },
  {
    id: 'wechat-viral-finder',
    name: 'wechat-viral-finder',
    category: '本人自研',
    summary:
      '实时爆款选题发现与核验技能，自动检索、核验并评分高潜公众号选题，输出可追溯灵感池与差异化切入角度。',
    platforms: ['Claude Code', 'Cursor'],
    repo: 'KlayPeter/peter-skills',
    repoUrl: 'https://github.com/KlayPeter/peter-skills',
    installCmd: 'npx skills add https://github.com/KlayPeter/peter-skills',
    sourceLabel: '本人开源 · peter-skills',
    sourcePath: 'KlayPeter/peter-skills/writer/wechat-viral-finder',
  },

  // === 本机日常挂载的社区开源 Skill ===
  {
    id: 'ui-ux-pro-max',
    name: 'ui-ux-pro-max',
    category: 'UI 设计',
    summary:
      '内置 79 种视觉风格、192 套行业配色、74 组字体搭配与 119 条 UX 规范，消除 AI 生成界面的千篇一律感。',
    platforms: ['Antigravity', 'Claude Code', 'Cursor'],
    repo: 'nextlevelbuilder/ui-ux-pro-max-skill',
    repoUrl: 'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill',
    installCmd: 'npx skills add nextlevelbuilder/ui-ux-pro-max-skill',
    sourceLabel: 'GitHub 开源',
    sourcePath: '~/.agents/skills/ui-ux-pro-max',
    highlight: true,
  },
  {
    id: 'modern-web-guidance',
    name: 'modern-web-guidance',
    category: '工程规范',
    summary:
      'Google Chrome 团队出品，实时检索最新 Baseline Web 平台标准（原生 Dialog、Popover、Sanitizer API、color-scheme）。',
    platforms: ['Antigravity', 'Chrome 官方插件'],
    repo: 'GoogleChrome/modern-web-guidance',
    repoUrl: 'https://github.com/GoogleChrome/modern-web-guidance',
    installCmd: 'npx skills add GoogleChrome/modern-web-guidance',
    sourceLabel: 'Google Chrome 官方',
    sourcePath: 'modern-web-guidance-plugin',
    highlight: true,
  },
  {
    id: 'ppt-master',
    name: 'ppt-master',
    category: '论文与办公',
    summary:
      'AI 驱动的多角色协作演示文稿生成系统，将 PDF / Markdown / URL 转为高质感可编辑 SVG 页面并导出原生 PPTX。',
    platforms: ['Claude Code', 'Cursor'],
    repo: 'hugohe3/ppt-master',
    repoUrl: 'https://github.com/hugohe3/ppt-master',
    installCmd: 'git clone https://github.com/hugohe3/ppt-master',
    sourceLabel: 'GitHub 开源',
    sourcePath: 'F:/skills/ppt-master',
  },
  {
    id: 'skill-creator',
    name: 'skill-creator',
    category: '元技能',
    summary:
      'Anthropic 官方元技能，用来把个人工作流、项目规范与脚本打包成标准可复用的 `SKILL.md` 技能包。',
    platforms: ['Claude Code', 'Anthropic 官方'],
    repo: 'anthropics/skills',
    repoUrl: 'https://github.com/anthropics/skills/tree/main/skills/skill-creator',
    installCmd: 'npx skills add anthropics/skills --skill skill-creator',
    sourceLabel: 'Anthropic 官方',
    sourcePath: '~/.claude/skills/skill-creator',
  },
  {
    id: 'ui-styling',
    name: 'ui-styling',
    category: 'UI 设计',
    summary:
      '来自 ClaudeKit，专注 Tailwind CSS、shadcn/ui 与无障碍交互组件（Dialog / Form / Dark Mode）的高一致性实现。',
    platforms: ['Antigravity', 'Claude Code'],
    repo: 'mrgoonie/claudekit-skills',
    repoUrl: 'https://github.com/mrgoonie/claudekit-skills',
    installCmd: 'npx skills add mrgoonie/claudekit-skills --skill ui-styling',
    sourceLabel: 'ClaudeKit 开源',
    sourcePath: '~/.agents/skills/ui-styling',
  },
  {
    id: 'design-system',
    name: 'design-system',
    category: 'UI 设计',
    summary:
      '三层 Design Token 架构（Primitive → Semantic → Component）、间距排版比例标尺与组件规格文档。',
    platforms: ['Antigravity', 'Claude Code'],
    repo: 'mrgoonie/claudekit-skills',
    repoUrl: 'https://github.com/mrgoonie/claudekit-skills',
    installCmd: 'npx skills add mrgoonie/claudekit-skills --skill design-system',
    sourceLabel: 'ClaudeKit 开源',
    sourcePath: '~/.agents/skills/design-system',
  },
  {
    id: 'design',
    name: 'design',
    category: 'UI 设计',
    summary:
      '覆盖品牌视觉、Logo、Banner、SVG 图标与社媒配图的综合视觉设计技能包（ClaudeKit v2.1）。',
    platforms: ['Antigravity', 'Claude Code'],
    repo: 'mrgoonie/claudekit-skills',
    repoUrl: 'https://github.com/mrgoonie/claudekit-skills',
    installCmd: 'npx skills add mrgoonie/claudekit-skills --skill design',
    sourceLabel: 'ClaudeKit 开源',
    sourcePath: '~/.agents/skills/design',
  },
  {
    id: 'slides',
    name: 'slides',
    category: 'UI 设计',
    summary: '用 HTML + Chart.js + Design Tokens 快速制作交互式网页演示幻灯片。',
    platforms: ['Antigravity', 'Claude Code'],
    repo: 'mrgoonie/claudekit-skills',
    repoUrl: 'https://github.com/mrgoonie/claudekit-skills',
    installCmd: 'npx skills add mrgoonie/claudekit-skills --skill slides',
    sourceLabel: 'ClaudeKit 开源',
    sourcePath: '~/.agents/skills/slides',
  },
  {
    id: 'brand-banner',
    name: 'brand & banner-design',
    category: 'UI 设计',
    summary:
      '保持个人品牌语调与视觉一致性，生成 GitHub README / 网站 Hero / 社媒横幅等多规格创意素材。',
    platforms: ['Antigravity', 'Claude Code'],
    repo: 'mrgoonie/claudekit-skills',
    repoUrl: 'https://github.com/mrgoonie/claudekit-skills',
    installCmd: 'npx skills add mrgoonie/claudekit-skills --skill banner-design',
    sourceLabel: 'ClaudeKit 开源',
    sourcePath: '~/.agents/skills/banner-design',
  },

  // === 本机私有定制 Skill ===
  {
    id: 'chinese-latex-thesis',
    name: 'chinese-latex-thesis',
    category: '论文与办公',
    summary:
      '专门适配惠州学院本科毕业论文模板（thesis-cls-Miya.cls）的中文 LaTeX 撰写、TikZ 流程图与编译排错技能。',
    platforms: ['Claude Code'],
    sourceLabel: '私有自建 · Local',
    isLocalCustom: true,
    sourcePath: '~/.claude/skills/chinese-latex-thesis',
  },
  {
    id: 'pdf-to-ppt',
    name: 'pdf-to-ppt',
    category: '论文与办公',
    summary:
      '基于 pdfplumber + python-pptx 的本地工具技能，将学术论文与调研 PDF 抽取版式并转为可编辑 PPTX。',
    platforms: ['Claude Code'],
    sourceLabel: '私有自建 · Local',
    isLocalCustom: true,
    sourcePath: '~/.claude/skills/pdf-to-ppt',
  },
  {
    id: 'meeting-summary',
    name: '会议总结助手',
    category: '论文与办公',
    summary:
      '解析真实语音转写或群聊讨论记录，自动提炼决议事项、待办分工与合规风险点的定制工作流。',
    platforms: ['Claude Code'],
    sourceLabel: '私有自建 · Local',
    isLocalCustom: true,
    sourcePath: '~/.claude/skills/会议总结助手',
  },
];

export const OPEN_SOURCE_SKILL_REPOS: OpenSourceSkillRepo[] = [
  {
    id: 'anthropics-skills',
    repo: 'anthropics/skills',
    displayName: 'Anthropic Official Skills',
    author: 'Anthropic',
    category: '官方标杆',
    summary:
      'Anthropic 官方开源的生产级 Agent Skill 范本库，涵盖 frontend-design、mcp-builder、doc-coauthoring 与 skill-creator。',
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
    summary:
      '把 AI 编码升级为纪律化软件工程工作流：头脑风暴 → 架构计划 → TDD → 系统化 Debug → 子代理评审。',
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
    summary:
      '前端设计工程天花板级 Skill，内置可检索配色、排版、风格推理与栈专属 UI 规范（本站设计同款工具）。',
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
    summary:
      '按开发、数据、安全、自动化与内容创作维度持续维护的开源 Agent Skills 精选索引目录。',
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
    summary:
      'TypeScript 专家开源的小巧可组合实战技能集，主打需求对齐、测试驱动开发（TDD）与领域建模。',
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
    summary:
      '将 Andrej Karpathy 的核心 AI 编程原则（先思考、克制修改、外科手术式改动、目标验证）凝练成极简 Skill。',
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
    summary:
      '聚合官方及 Supabase、Stripe、Cloudflare 等顶级工程团队维护的生产级 Agent Skills 合集。',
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
    summary:
      'YC 团队开源的工程协作 Skill 套件，强调严格代码审查、QA 自动化验证与破坏性操作防护。',
    installCmd: 'npx skills add garrytan/gstack',
    verifiedNote: 'YC 团队开源',
    fallbackStars: 11600,
    fallbackForks: 840,
    featuredSkill: 'code-review-qa',
  },
  {
    id: 'khazix-skills',
    repo: 'KKKKhazix/khazix-skills',
    displayName: 'Khazix Skills (数字生命卡兹克)',
    author: 'KKKKhazix',
    category: '工程工作流',
    summary:
      '数字生命卡兹克开源的 40+ 高频 Agent 技能合集，含 aihot 实时 AI 热点查询、neat-freak 记忆审计、hv-analysis 深度调研与写作引擎。',
    installCmd: 'npx skills add KKKKhazix/khazix-skills',
    verifiedNote: '中文开源高热度',
    fallbackStars: 3200,
    fallbackForks: 420,
    featuredSkill: 'aihot',
  },
  {
    id: 'peter-skills',
    repo: 'KlayPeter/peter-skills',
    displayName: "Peter's AI Agent Skills (个人开源)",
    author: 'KlayPeter',
    category: '个人自研',
    summary:
      '我开源的 6 合 1 实战技能仓库（MIT）：覆盖 AI 原生六阶段研发闭环（run-ai-native-sdlc）、公众号深度写作与多主题排版、故事圆环润色与爆款选题核验。',
    installCmd: 'npx skills add https://github.com/KlayPeter/peter-skills',
    verifiedNote: '本人自研开源',
    fallbackStars: 8,
    fallbackForks: 1,
    featuredSkill: 'run-ai-native-sdlc',
  },
  {
    id: 'control-yours-skills',
    repo: 'KlayPeter/control-yours-skills',
    displayName: 'Control Your Skills (个人开源)',
    author: 'KlayPeter',
    category: '个人自研',
    summary:
      '我自研的本地优先桌面 Skill 管理器（Electron + Next.js + SQLite），支持导入 ZIP / GitHub 仓库审查安装与多端工作区扫描。',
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
