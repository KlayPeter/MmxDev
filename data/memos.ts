import { Memo } from '../types';

export const INITIAL_MEMOS: Memo[] = [
  {
    id: 'memo-seed-1',
    content:
      '正式启动 **MmxDev 2.0** 改造！把原来的作品集升级成「建筑网格 + 悬浮 Dock + 随手记 + 影像 + 实验室」一体化数字空间。以后冒出想法不用再打开终端跑 `hexo d` 了，打开网页就能随手记。',
    createdAt: '2026-12-27T13:20:00.000Z',
    category: '开发日志',
    tags: ['MmxDev', '建站', '随手记'],
    pinned: true,
    isMock: true,
  },
  {
    id: 'memo-seed-2',
    content:
      '回头翻了翻 `KlayPeter.github.io` 和 `learning-share`，虽然准备启程做新站，但那 14 篇博文和 40+ 篇前端笔记都是实打实踩坑攒下来的，整理成两篇复盘笔记收进归档里，特别有成就感。',
    createdAt: '2026-12-26T10:45:00.000Z',
    category: '灵感',
    tags: ['归档', 'Hexo', 'VuePress'],
    isMock: true,
  },
  {
    id: 'memo-seed-3',
    content:
      '用 Web Audio API 合成了 5 种微交互音效（tick / click / pop / switch / chime），代码不到 80 行、零外部 mp3 加载，点切换按钮时那种微妙的机械阻尼感太上头了。',
    createdAt: '2026-12-22T15:10:00.000Z',
    category: '折腾',
    tags: ['WebAudio', '微交互', 'Lab'],
    isMock: true,
  },
  {
    id: 'memo-seed-4',
    content:
      '最近用 Vibe Coding 做原型的一个深刻体会：审美和信息架构才是决定作品上限的东西，代码生成只是加速器。先把设计规范（间距、虚线网格、暖纸色阶、键盘快捷键）定死，AI 写出来的东西质感完全不一样。',
    createdAt: '2026-12-18T08:30:00.000Z',
    category: '灵感',
    tags: ['VibeCoding', '设计工程'],
    isMock: true,
  },
  {
    id: 'memo-seed-5',
    content:
      '傍晚去江边跑了 5 公里，喝了一杯冰美式。保持好体能和好奇心，2026 冲就完了。',
    createdAt: '2026-12-12T11:05:00.000Z',
    category: '生活',
    tags: ['运动', '咖啡'],
    isMock: true,
  },
];
