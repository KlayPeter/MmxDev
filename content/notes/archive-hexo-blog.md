---
title: 建站复盘：从 Hugo 到 Hexo + Butterfly（KlayPeter.github.io）
date: 2025-08-23
category: 建站经验
tags:
  - Hexo
  - Hugo
  - GitHub Pages
  - 博客归档
  - 个人成长
repoUrl: https://github.com/KlayPeter/KlayPeter.github.io
liveUrl: https://klaypeter.github.io/
localPath: F:\个人\博客\min-blog\my-min-blog
status: archived
summary: 记录从 2024 年初次折腾 Hugo，到 2025 年切换 Hexo + Butterfly 并配合自建 GitHub 图床稳定输出 14 篇实战博文的完整经验与复盘。
---

# 建站复盘：从 Hugo 到 Hexo + Butterfly（KlayPeter.github.io）

> **在线站点**：https://klaypeter.github.io/  
> **GitHub 仓库**：https://github.com/KlayPeter/KlayPeter.github.io  
> **本地源码存档**：`F:\个人\博客\min-blog\my-min-blog`（早期 Hugo 试验目录保留在 `F:\个人\博客\new-blog\MyMinBlog` 与 `D:\个人博客搭建\`）

---

## 一、项目概览

「密码箱的个人博客」是我在 2024–2025 年间从零摸索静态博客与 GitHub Pages 托管的代表作品。它经历过三次技术选型迭代，最终稳定在 **Hexo + Butterfly 主题 + GitHub 图床 + GitHub Pages** 方案，累计沉淀了 **14 篇**偏工程实战与折腾记录的长文。

| 维度 | 配置详情 |
| :--- | :--- |
| 站点名称 | 密码箱 · 密码箱的个人博客 |
| 框架与主题 | Hexo + `hexo-theme-butterfly` |
| 代码高亮与渲染 | Prism.js（带行号、预处理）+ `hexo-filter-github-emojis` |
| 图床方案 | GitHub 仓库（`KlayPeter/blog-image-bed`）+ jsDelivr CDN |
| 部署方式 | `hexo-deployer-git` 一键推送至 `KlayPeter.github.io` 的 `main` 分支 |
| 最后更新部署 | 2025-08-23 |

---

## 二、技术演进时间线

1. **2024-03｜初探静态博客与 GitHub Pages**
   - 在 `D:\个人博客搭建\` 首次配置 Git、Hugo 与 `KlayPeter.github.io` 仓库，体验了 Ananke / HugoMDL 等早期主题。
2. **2024-10 ~ 2024-11｜Hugo + PaperMod 实践（`MyMinBlog`）**
   - 使用 Hugo 搭配 PaperMod 主题搭建 `Min's Blog`，配置了暗黑模式自动切换、站内搜索、阅读时长、数学公式（Goldmark Math）与 Monokai 代码高亮，并上线了 8 篇早期文章。
3. **2025-02 ~ 2025-08｜切换到 Hexo + Butterfly（稳定版）**
   - 因为 Hugo 主题深度定制门槛偏高，转向生态更成熟、中文资料更丰富的 Hexo + Butterfly。
   - 采用了 `_config.butterfly.yml` 独立覆盖主题配置的推荐做法，避免后续升级主题覆盖自定义项。
   - 配合自建图床实现了标准的本地写作与发布流：`hexo new` → `hexo cl && hexo g && hexo d`。

---

## 三、已沉淀的内容资产（14 篇）

这套博客以**实战教程、踩坑复盘、效率折腾**为主，核心归档如下：

- **前端工程与性能**
  - 《首屏渲染优化》
  - 《总结前端接接口的方式》
  - 《验证请求头、登陆与认证》
  - 《前端学习建议》
- **云部署与 AI 实践**
  - 《将数据库、后端接口部署到云服务器上》
  - 《自己动手使用云服务器》
  - 《部署DeepSeek》
- **建站与工具折腾**
  - 《使用hexo搭建个人博客》
  - 《自己动手基于hugo和github-page搭建个人博客》
  - 《使用VuePress搭建学习博客》
  - 《细说图床&&搭建自己的图床》
  - 《markdown-icon》
  - 《细说翻墙》
  - 《我的第一篇博客》

---

## 四、经验收获与新站迭代思考

### 做得好的地方
- **零成本稳定上线**：纯静态构建 + GitHub Pages，免去了服务器续费和运维焦虑。
- **形成输出闭环**：从踩坑（云服务器、图床、DeepSeek 部署、接口总结）到成文发布，养成了把实战变成可复用文档的习惯。
- **配置解耦意识**：学会通过根目录 `_config.butterfly.yml` 覆盖主题配置，降低维护成本。

### 局限与向新平台（MmxDev）演进的原因
- **写作摩擦力高**：必须回到本地电脑打开项目、跑 `hexo` 命令推送，难以做到「灵感来了随手写、随手记录」。
- **品牌与作品割裂**：博客、学习笔记、个人作品集分散在三个站点，访客难以一眼看到完整的技术面貌。
- **创意表达受限**：传统博客主题偏重文章列表，很难自由融入 3D 交互、AI Demo、小玩具等持续迭代的「实验室」玩法。

> **归档说明**：原仓库与本地工程完整保留，作为第一代个人博客的成长见证，并在新版 `MmxDev` 中继续提供外链与归档入口。
