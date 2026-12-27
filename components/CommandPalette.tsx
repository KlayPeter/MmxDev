import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Aperture,
  ArrowRight,
  Cube,
  Flask,
  House,
  MagnifyingGlass,
  Moon,
  NotePencil,
  PenNib,
  SpeakerHigh,
  Sun,
  UserCircle,
} from '@phosphor-icons/react';
import { NativeDialog } from './NativeDialog';
import { usePreferences } from '../context/PreferencesContext';
import { BUILTIN_ARTICLES } from '../data/articles';
import { PROJECTS } from '../data/projects';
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
        title: '写作与随手记',
        subtitle: 'G W',
        icon: <PenNib size={15} />,
        keywords: 'blog writing 博客 写作 文章',
        run: closeAnd(() => navigate('/writing')),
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
        title: '新奇互动实验室',
        subtitle: 'G L · 3D / 点阵 / 音效',
        icon: <Flask size={15} />,
        keywords: 'lab playground 3d halftone 实验 玩具',
        run: closeAnd(() => navigate('/lab')),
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
      group: '文章',
      title: a.title,
      subtitle: `${a.date} · ${a.category}`,
      icon: <PenNib size={15} />,
      keywords: `${a.title} ${a.tags.join(' ')} ${a.category}`,
      run: closeAnd(() => navigate(`/writing/${a.slug}`)),
    }));

    return [...navActions, ...projectActions, ...articleActions];
  }, [navigate, resolvedTheme, setCommandOpen, setSound, setTheme, soundEnabled]);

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
