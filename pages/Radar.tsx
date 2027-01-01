import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Broadcast, Sparkle, Trophy } from '@phosphor-icons/react';
import { PageBanner } from '../components/PageBanner';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { HotRadarPanel } from '../components/lab/HotRadarPanel';
import { MySkillArsenalView, SkillLeaderboardView } from '../components/lab/SkillHubPanel';
import { MY_INSTALLED_SKILLS, OPEN_SOURCE_SKILL_REPOS } from '../data/labSkills';

type RadarTab = 'hot' | 'leaderboard' | 'arsenal';

function resolveRadarTab(param: string | null): RadarTab {
  if (param === 'leaderboard' || param === 'skills') return 'leaderboard';
  if (param === 'arsenal' || param === 'mine') return 'arsenal';
  return 'hot';
}

const Radar: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<RadarTab>(() =>
    resolveRadarTab(searchParams.get('tab'))
  );

  useEffect(() => {
    const resolved = resolveRadarTab(searchParams.get('tab'));
    if (resolved !== activeTab) {
      setActiveTab(resolved);
    }
  }, [searchParams, activeTab]);

  const switchTab = (tab: RadarTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'hot' ? {} : { tab });
  };

  return (
    <div>
      <PageBanner
        title="AI 雷达"
        subtitle="实时追踪全球中文 AI 热点与每日精选日报（直连卡兹克 AIHOT 2.0 公开接口），同步收录开源 Agent Skill 实时榜与我日常在用的装备库。"
        badge="AIHOT 2.0 · Skill 榜 · 装备库"
        blueprint
      />

      {/* Flat 3-Tab Structure — Zero Nested Tabs! */}
      <SegmentedTabs
        layoutId="radar-main-tabs"
        ariaLabel="AI 雷达板块切换"
        variant="bar"
        className="mb-8"
        value={activeTab}
        onChange={switchTab}
        items={[
          {
            id: 'hot',
            label: 'AI 热点日报',
            icon: <Broadcast size={14} weight="duotone" />,
            badge: 'AIHOT',
          },
          {
            id: 'leaderboard',
            label: 'Skill 实时排行榜',
            icon: <Trophy size={14} weight="duotone" />,
            badge: OPEN_SOURCE_SKILL_REPOS.length,
          },
          {
            id: 'arsenal',
            label: '我的 Skill 装备库',
            icon: <Sparkle size={14} weight="fill" />,
            badge: MY_INSTALLED_SKILLS.length,
          },
        ]}
      />

      {activeTab === 'hot' && <HotRadarPanel />}
      {activeTab === 'leaderboard' && <SkillLeaderboardView />}
      {activeTab === 'arsenal' && <MySkillArsenalView />}
    </div>
  );
};

export default Radar;
