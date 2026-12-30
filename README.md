# MMX.dev 2.0 — 麦旻轩的建筑网格数字花园

融合**个人作品集 + 长文博客 + 随手记 + 影像媒体 + 新奇互动实验室**的个人数字大本营。采用现代建筑虚线标尺网格美学、暖纸白 / 深焙黑双主题、底部悬浮毛玻璃 Dock 导航与可插拔前端存储层。

---

## 核心特性

- **交互式半调点阵肖像**：基于 HTML5 Canvas 实时将真实人像转为细腻半调点阵，自动智能抠除证件照蓝底、支持明暗双正向点阵渲染、鼠标磁力微扰动与点击切色。
- **底部悬浮毛玻璃 Dock + 全局快捷键**：
  - `G` + `H / W / P / J / L / A` 快速切换首页 / 写作 / 影像 / 项目 / 实验室 / 关于
  - `⌘K` / `Ctrl+K` 唤起全局命令面板，秒搜文章、项目、实验室与快捷操作
  - 偏好设置弹窗：浅色 / 系统 / 深色三态主题、Web Audio 合成微交互音效开关、建筑网格标尺开关
- **写作空间（`/writing`）**：
  - **技术博客**：自动扫描加载 `content/blog/*.md`（已迁移全部 14 篇旧站技术长文 + 2 篇 AI 专栏 + 2 篇建站复盘），按年份归档 + 超大水印年份 + 宽屏侧边 Scroll-Spy 目录 + 代码块语法高亮与一键复制
  - **生活写作**：自动扫描加载 `content/life/*.md`，采用更温暖舒展的散文卡片排版，记录成长思考、读书观影与生活切片
  - **随手记 Memos**：开箱即用的 Flomo 式即时记录栏（`⌘/Ctrl + Enter` 立即发布），支持置顶、编辑、筛选、搜索与一键导出 Markdown
  - **旧站归档**：完整保留 `KlayPeter.github.io`（Hexo + Butterfly）与 `learning-share`（VuePress 2 + Theme Hope）两套历史站点的站内复盘笔记（源文件位于 `content/notes/`）
- **影像与媒体（`/media`）**：带取景器校准角标的瀑布流画廊、原生 `<dialog>` 高清 EXIF 灯箱（支持 `← / → / Esc`）、本地上传预览与交互式循环唱片架、3D 珍藏书架。
- **作品集与 AI 专栏（`/projects`）**：蓝图罗盘横幅 + STAR 深度项目复盘 + AI 工程思考专栏。
- **实验室 Lab 2.0（`/lab`）**：
  - **互动玩具站（5 个可玩实验）**：
    - `EXP 01`：基于 Vercel `shuding/cobe` v2 的 5KB 3D 点阵地球仪（带惠州出发 3D 航线弧、城市定位与「展开平面地图」变形）
    - `EXP 02`：纯 Canvas 60fps 像素落沙物理沙盒（沙/水/火/木/石墙/蒸汽元胞自动机 + 沙漏与瀑布篝火预设）
    - `EXP 03`：点阵 / 复古像素 / ASCII 字符画三模式工坊（调参、抠蓝底、传图与导出 PNG）
    - `EXP 04`：带物理角动量惯性甩动的 3D / 4D 线框全息投影仪（4D 超立方体 / 二十面体 / 环形曲面）
    - `EXP 05`：3D 透视校准卡片 & Web Audio 机械音效合成台
  - **Skill 装备库 & 排行榜（`/lab?tab=skills`）**：集成个人自研 [Control Your Skills](https://github.com/KlayPeter/control-yours-skills)、12 个本机常用 Skill 清单，以及直连 GitHub API 拉取实时 Star 的开源免费 Skill 排行榜（含一键复制 `npx skills add` 安装命令与安全白名单提示）。
  - **每日技术热点雷达（`/lab?tab=radar`）**：浏览器免费免 Key 直连 **Hacker News**、**GitHub AI/Skills/WebGL 热榜**、**Dev.to 热文**，并内置自建 **DailyHotApi / NewsNow** 中文热榜接口配置位。

---

## 替换 Mock 数据与接入后端指南

当前项目为「前端先行」架构，所有待替换的 Mock 数据均集中在 `data/` 目录：

- **个人基础信息 / 经历 / 旧站链接**：`data/experience.ts`
- **头像原图**：`public/avatar.jpg`（替换同名文件即可自动生成新点阵）
- **技术博客与生活写作**：直接往 `content/blog/`（技术博客）或 `content/life/`（生活写作）放 `.md` 文件即可自动加载，无需修改代码（聚合入口在 `data/articles.ts`）
- **初始随手记**：`data/memos.ts`
- **影像照片 / 唱片 / 书架**：`data/media.ts`
- **项目作品集**：`data/projects.ts`
- **接入后端 API**：见 `services/contentStore.ts` 中的 `ContentRepository` 接口。后续接入自建 Node/NestJS（如复用 `mmx-blog-api`）或 Supabase 时，只需实现同一接口替换 `LocalContentRepository` 即可零重构切换。

---

## 本地运行

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 生产构建
```
