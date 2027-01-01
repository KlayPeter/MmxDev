import React from 'react';
import {
  Brain,
  ChatCircleDots,
  CloudArrowUp,
  Compass,
  Cpu,
  GameController,
  GridFour,
  Layout,
  Notebook,
} from '@phosphor-icons/react';
import { Project } from '../types';

export const ProjectIcon: React.FC<{ kind?: Project['iconKind']; size?: 'sm' | 'md' }> = ({
  kind = 'grid',
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-9 h-9 rounded-lg' : 'w-11 h-11 rounded-xl';
  const iconSize = size === 'sm' ? 18 : 21;

  const map: Record<NonNullable<Project['iconKind']>, { icon: React.ReactNode; accent: string }> = {
    agent: {
      icon: <Cpu size={iconSize} weight="duotone" aria-hidden="true" />,
      accent: 'text-[var(--signal)]',
    },
    rpg: {
      icon: <GameController size={iconSize} weight="duotone" aria-hidden="true" />,
      accent: 'text-amber-600 dark:text-amber-400',
    },
    note: {
      icon: <Notebook size={iconSize} weight="duotone" aria-hidden="true" />,
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    ai: {
      icon: <Brain size={iconSize} weight="duotone" aria-hidden="true" />,
      accent: 'text-[var(--signal)]',
    },
    chat: {
      icon: <ChatCircleDots size={iconSize} weight="duotone" aria-hidden="true" />,
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    cloud: {
      icon: <CloudArrowUp size={iconSize} weight="duotone" aria-hidden="true" />,
      accent: 'text-sky-600 dark:text-sky-400',
    },
    cms: {
      icon: <Layout size={iconSize} weight="duotone" aria-hidden="true" />,
      accent: 'text-violet-600 dark:text-violet-400',
    },
    nav: {
      icon: <Compass size={iconSize} weight="duotone" aria-hidden="true" />,
      accent: 'text-amber-600 dark:text-amber-400',
    },
    grid: {
      icon: <GridFour size={iconSize} weight="duotone" aria-hidden="true" />,
      accent: 'text-[var(--gray-12)]',
    },
  };

  const entry = map[kind];

  return (
    <div
      className={`${dim} shrink-0 border border-[var(--gray-4)] bg-[var(--gray-2)] flex items-center justify-center relative overflow-hidden shadow-xs`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 blueprint-grid-bg opacity-45 pointer-events-none"
      />
      <span className={`relative z-10 ${entry.accent}`}>{entry.icon}</span>
    </div>
  );
};
