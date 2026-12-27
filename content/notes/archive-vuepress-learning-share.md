---
title: 建站复盘：用 VuePress 2 + Theme Hope 搭建体系化学习知识库（Learning Share）
date: 2025-12-18
category: 建站经验
tags:
  - VuePress
  - Theme Hope
  - 知识库
  - GitHub Pages
  - 博客归档
repoUrl: https://github.com/KlayPeter/learning-share
liveUrl: https://klaypeter.github.io/learning-share/
localPath: F:\个人\博客\my-blog
status: archived
summary: 记录从 VuePress 1 + Reco 升级到 VuePress 2 + Vite + Theme Hope，搭建覆盖前端工程、React 专题、CSS、面试题库与读书笔记的系统化学习站的实战经验。
---

# 建站复盘：用 VuePress 2 + Theme Hope 搭建体系化学习知识库（Learning Share）

> **在线站点**：https://klaypeter.github.io/learning-share/  
> **GitHub 仓库**：https://github.com/KlayPeter/learning-share  
> **本地源码存档**：`F:\个人\博客\my-blog`（静态构建分支克隆：`F:\个人\博客\learning-share`）

---

## 一、项目概览

「KlayPeter 的学习博客（Learning Share）」是与主博客定位互补的**文档型知识库**。不同于按时间流排列的博文，它通过清晰的树状侧边栏把前端学习笔记、CSS 技巧、面试八股与技术读书笔记结构化组织起来，践行「**能产出、能坚持、能分享**」的积累理念。

| 维度 | 配置详情 |
| :--- | :--- |
| 站点名称 | KlayPeter 的学习博客 |
| 框架与主题 | VuePress 2（`^2.0.0-rc.18`）+ `@vuepress/bundler-vite` + `vuepress-theme-hope` |
| 配置方式 | TypeScript 强类型配置（`docs/.vuepress/config.ts`） |
| 路径前缀 | `base: '/learning-share/'`（挂载于 GitHub Pages 子路径） |
| 部署机制 | `deploy.sh` 自动构建 `docs/.vuepress/dist` 并推送至 `gh-pages` 分支 |
| 最近一次升级部署 | 2025-12-18 |

---

## 二、版本升级与踩坑经验

1. **从 VuePress 1（Reco）升级到 VuePress 2（Theme Hope + Vite）**
   - 早期版本基于 VuePress 1 + `vuepress-theme-reco` 搭建，配置在 `config.js` 与 `palette.styl` 中。
   - 2025 年 12 月完成全面现代化重构：升级到基于 Vue 3 与 Vite 的 VuePress 2 + Theme Hope，获得了暗黑模式、代码复制、Markdown 增强（提示容器、任务列表、高亮标记、上下标）和更流畅的响应式体验。
2. **Markdown 迁移批处理排坑**
   - VuePress 2 使用 Vue 3 模板编译器解析 Markdown，对文档中的裸 `<tag>` 和特殊正则符号极其敏感。
   - 升级过程中针对性编写了自动修复脚本（`fix-all-html-tags.js`、`fix-regex-complete.js`、`fix-git-workflow.js` 等），解决了历史笔记批量构建报错的问题。
3. **Windows 自动化部署脚本经验**
   - `deploy.sh` 封装了 `npm run docs:build` → `git init` → `git push -f ... master:gh-pages` 的完整流程。
   - 在 Windows 原生命令行无法直接运行 `.sh` 脚本，通过 Git Bash（MINGW64）执行 `sh deploy.sh` 即可稳定发布。

---

## 三、已沉淀的知识体系（4 大模块 · 40+ 篇文档）

- **前端工程与核心技术（`studyNote/`）**
  - 工程化与工具：Webpack、Vite、Gulp、Git / Git Workflow、Nginx、SSR
  - 语言与核心 API：TypeScript、正则表达式、Axios 攻略、Web Worker、IndexedDB、前端存储与缓存、接口方式总结、认证与请求头、爬虫基础
  - 框架与样式：Vue 状态管理、TailwindCSS、SCSS、Angular、jQuery、XML
  - **React 专题（10 篇成体系笔记）**：基础、全局状态管理、Router、Hooks、React + TS、React Native、Ant Design、Next.js、React 进阶、开源项目学习
- **CSS 专题（`cssNote/`）**
  - CSS 动画（Animation）、CSS 过渡（Transition）
- **面试准备题库（`interview/`）**
  - HTML、CSS、JavaScript、Vue（两篇）、算法（两篇）、操作系统
- **技术书籍笔记（`bookNote/`）**
  - 《图解浏览器工作原理》读书总结

---

## 四、经验收获与新站定位分工

### 做得好的地方
- **极佳的知识检索结构**：多级侧边栏 + 分类导航让复习与查漏补缺非常高效，尤其在准备前端/全栈面试期间发挥了直接作用。
- **工程化迁移能力**：经历了一次完整的框架跨大版本升级（VuePress 1 → 2），并用脚本批量解决内容兼容性问题。

### 与新版 `MmxDev` 的定位衔接
- `learning-share` 作为**系统化文档知识库**继续完整保留，无需删改，保持独立访问与 GitHub 开源展示。
- 新版 `MmxDev` 将聚焦**统一个人门面（作品集）+ 轻量高频率的博客/随手记 + 持续折腾的新奇交互实验室**，并通过归档与精选入口把这份知识沉淀自然纳入个人主页生态。
