import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Aperture,
  ArrowRight,
  Broadcast,
  Cube,
  Flask,
  House,
  MagnifyingGlass,
  Moon,
  NotePencil,
  PenNib,
  Sparkle,
  SpeakerHigh,
  Sun,
  UserCircle,
} from '@phosphor-icons/react';
import { NativeDialog } from './NativeDialog';
import { usePreferences } from '../context/PreferencesContext';
import { BUILTIN_ARTICLES } from '../data/articles';
import { PROJECTS } from '../data/projects';
import { MY_INSTALLED_SKILLS } from '../data/labSkills';
import { contentStore } from '../services/contentStore';
import { playSound } from '../utils/sound';

interface CommandAction {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  keywords: string;
  run: () => void;
}

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const { commandOpen, setCommandOpen, resolvedTheme, setTheme, soundEnabled, setSound } =
    usePreferences();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [commandOpen]);

  const actions = useMemo<CommandAction[]>(() => {
    const closeAnd = (fn: () => void) => () => {
      playSound('click');
      setCommandOpen(false);
      fn();
    };

    const drafts = contentStore.getDraftArticles();
    const memos = contentStore.getMemos();
    const allArticles = [...drafts, ...BUILTIN_ARTICLES];

    const navActions: CommandAction[] = [
      {
        id: 'nav-home',
        group: '导航',
        title: '回到首页',
        subtitle: 'G H',
        icon: <House size={15} />,
        keywords: 'home 首页 主页',
        run: closeAnd(() => navigate('/')),
      },
      {
        id: 'nav-writing-memo',
        group: '快捷操作',
        title: '去写一条随手记 / 闪念',
        subtitle: '直达随手记编辑器',
        icon: <NotePencil size={15} />,
        keywords: 'memo 随手记 写 笔记 闪念 note',
        run: closeAnd(() => navigate('/writing?tab=memos')),
      },
      {
        id: 'nav-writing',
        group: '导航',
        title: '技术博客（含全部历史博文）',
        subtitle: 'G W',
        icon: <PenNib size={15} />,
        keywords: 'blog writing 博客 技术 文章',
        run: closeAnd(() => navigate('/writing')),
      },
      {
        id: 'nav-writing-life',
        group: '导航',
        title: '生活写作与随笔',
        subtitle: '成长思考与日常记录',
        icon: <PenNib size={15} />,
        keywords: 'life essay 生活 写作 随笔 日记',
        run: closeAnd(() => navigate('/writing?tab=life')),
      },
      {
        id: 'nav-media',
        group: '导航',
        title: '影像与媒体画廊',
        subtitle: 'G P',
        icon: <Aperture size={15} />,
        keywords: 'media photos 照片 摄影 媒体 唱片',
        run: closeAnd(() => navigate('/media')),
      },
      {
        id: 'nav-projects',
        group: '导航',
        title: '项目作品集',
        subtitle: 'G J',
        icon: <Cube size={15} />,
        keywords: 'projects portfolio 作品 项目',
        run: closeAnd(() => navigate('/projects')),
      },
      {
        id: 'nav-lab',
        group: '导航',
        title: '互动实验室（3D 地球仪 / 落沙 / 点阵 / 4D）',
        subtitle: 'G L · 5 个创意编码玩具',
        icon: <Flask size={15} />,
        keywords: 'lab playground 3d globe sand halftone 实验 玩具 地球仪 落沙',
        run: closeAnd(() => navigate('/lab')),
      },
      {
        id: 'nav-radar',
        group: '导航',
        title: 'AI 雷达（卡兹克 AIHOT 实时中文热点 & 日报）',
        subtitle: 'G R · AIHOT / HN / GitHub',
        icon: <Broadcast size={15} />,
        keywords: 'radar aihot khazix 卡兹克 hot news trending hacker news github 热点 雷达 日报',
        run: closeAnd(() => navigate('/radar')),
      },
      {
        id: 'nav-radar-leaderboard',
        group: '导航',
        title: '开源 Agent Skill 实时排行榜',
        subtitle: 'GitHub 实时 Stars 榜单',
        icon: <Sparkle size={15} />,
        keywords: 'skill skills 排行榜 leaderboard claude antigravity khazix peter-skills',
        run: closeAnd(() => navigate('/radar?tab=leaderboard')),
      },
      {
        id: 'nav-radar-arsenal',
        group: '导航',
        title: '我的 Skill 装备库（含 peter-skills）',
        subtitle: '本机挂载与本人开源 6 合 1',
        icon: <Sparkle size={15} />,
        keywords: 'arsenal 装备库 peter-skills control-yours-skills 常用 skill',
        run: closeAnd(() => navigate('/radar?tab=arsenal')),
      },
      {
        id: 'nav-about',
        group: '导航',
        title: '关于我与联系方式',
        subtitle: 'G A',
        icon: <UserCircle size={15} />,
        keywords: 'about contact resume 关于 简历 联系',
        run: closeAnd(() => navigate('/about')),
      },
      {
        id: 'act-theme',
        group: '快捷操作',
        title: resolvedTheme === 'dark' ? '切换为浅色（暖纸白）' : '切换为深色（深焙黑）',
        subtitle: '外观切换',
        icon: resolvedTheme === 'dark' ? <Sun size={15} /> : <Moon size={15} />,
        keywords: 'theme dark light 主题 暗黑 浅色',
        run: closeAnd(() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')),
      },
      {
        id: 'act-sound',
        group: '快捷操作',
        title: soundEnabled ? '关闭微交互音效' : '开启微交互音效',
        subtitle: 'Web Audio 反馈',
        icon: <SpeakerHigh size={15} />,
        keywords: 'sound audio mute 音效 静音',
        run: closeAnd(() => setSound(!soundEnabled)),
      },
    ];

    const projectActions: CommandAction[] = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      group: '项目',
      title: p.title,
      subtitle: p.tags.slice(0, 3).join(' · '),
      icon: <Cube size={15} />,
      keywords: `${p.title} ${p.tags.join(' ')} ${p.description}`,
      run: closeAnd(() => navigate(`/project/${p.id}`)),
    }));

    const articleActions: CommandAction[] = allArticles.map((a) => ({
      id: `art-${a.id}`,
      group: a.section === 'life' ? '生活写作' : '技术博客',
      title: a.title,
      subtitle: `${a.date} · ${a.category}`,
      icon: <PenNib size={15} />,
      keywords: `${a.title} ${a.tags.join(' ')} ${a.category}`,
      run: closeAnd(() => navigate(`/writing/${a.slug}`)),
    }));

    const skillActions: CommandAction[] = MY_INSTALLED_SKILLS.map((s) => ({
      id: `skill-${s.id}`,
      group: '常用 Skill',
      title: s.name,
      subtitle: `${s.category} · ${s.summary.slice(0, 32)}`,
      icon: <Sparkle size={15} />,
      keywords: `${s.name} ${s.category} ${s.summary} ${s.platforms.join(' ')} skill`,
      run: closeAnd(() => navigate('/radar?tab=arsenal')),
    }));

    const memoActions: CommandAction[] = memos.slice(0, 20).map((m) => {
      const clean = m.content.replace(/[#*`>\n]+/g, ' ').trim();
      return {
        id: `memo-${m.id}`,
        group: '随手记',
        title: clean.length > 42 ? `${clean.slice(0, 42)}...` : clean,
        subtitle: `${m.category} · ${m.tags.map((t) => `#${t}`).join(' ')}`,
        icon: <NotePencil size={15} />,
        keywords: `${clean} ${m.category} ${m.tags.join(' ')} memo 随手记`,
        run: closeAnd(() => navigate('/writing?tab=memos')),
      };
    });

    return [...navActions, ...projectActions, ...articleActions, ...skillActions, ...memoActions];
  }, [commandOpen, navigate, resolvedTheme, setCommandOpen, setSound, setTheme, soundEnabled]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 12);
    return actions.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q) ||
        (a.subtitle && a.subtitle.toLowerCase().includes(q))
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const activeEl = itemRefs.current[selectedIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex, filtered.length]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].run();
    }
  };

  return (
    <NativeDialog
      open={commandOpen}
      onClose={() => setCommandOpen(false)}
      ariaLabel="全局命令面板"
      showCloseButton={false}
      className="w-full max-w-lg"
    >
      <div className="flex flex-col max-h-[70dvh]" onKeyDown={handleKeyDown}>
        <div className="flex items-center gap-3 px-4 py-3.5 hairline-b bg-[var(--gray-1)]">
          <MagnifyingGlass size={17} className="text-[var(--gray-7)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索文章、项目、实验室或输入命令..."
            className="w-full bg-transparent text-[14px] text-[var(--gray-12)] placeholder:text-[var(--gray-7)] focus:outline-none"
          />
          <kbd className="keycap shrink-0">ESC</kbd>
        </div>

        <div className="overflow-y-auto p-2 space-y-0.5 max-h-[52dvh]">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[var(--gray-8)]">
              没有匹配到「{query}」的结果
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.run}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--gray-3)] text-[var(--gray-12)]'
                      : 'text-[var(--gray-10)] hover:bg-[var(--gray-2)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`shrink-0 ${
                        active ? 'text-[var(--signal)]' : 'text-[var(--gray-7)]'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium truncate">{item.title}</div>
                      {item.subtitle && (
                        <div className="text-[11px] font-mono text-[var(--gray-7)] truncate">
                          {item.group} · {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <ArrowRight
                    size={13}
                    className={`shrink-0 transition-opacity ${
                      active ? 'opacity-100 text-[var(--signal)]' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 hairline-t bg-[var(--gray-2)] flex items-center justify-between text-[11px] font-mono text-[var(--gray-7)]">
          <span>↑↓ 选择 · Enter 确认</span>
          <span>MMX.dev Command</span>
        </div>
      </div>
    </NativeDialog>
  );
};
