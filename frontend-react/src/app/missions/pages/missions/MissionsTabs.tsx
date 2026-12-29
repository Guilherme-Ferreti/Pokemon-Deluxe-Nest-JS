import { IconCheck } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/hooks/useTabInUrl';
import { countOf } from '@/shared/lib/utils';
import { isClaimable } from '../../lib/missions';
import type { Missions } from '../../types/missions';
import { MissionAchievementGroup } from './MissionAchievementGroup';
import { MissionCard } from './MissionCard';
import { MissionStreakCard } from './MissionStreakCard';

type MissionsTabsProps = {
  missions: Missions;
};

const tabLabels = { daily: 'Daily', achievements: 'Achievements' };

export function MissionsTabs({ missions }: MissionsTabsProps) {
  const [selectedTab, selectTab] = useTabInUrl<keyof typeof tabLabels>(
    tabLabels,
    'daily',
  );

  const isAllDone =
    missions.streakBonuses.length === 0 &&
    missions.dailies.every(({ isClaimed }) => isClaimed);

  const claimableAchievementCount = missions.achievementGroups
    .flatMap(({ achievements }) => achievements)
    .filter(isClaimable).length;

  return (
    <Tabs
      className="gap-4"
      value={selectedTab}
      onValueChange={selectTab}
      data-test="missions-tabs"
    >
      <TabsList>
        <TabsTrigger
          value="daily"
          data-test="missions-tabs__daily-button"
        >
          {tabLabels.daily}
        </TabsTrigger>
        <TabsTrigger
          value="achievements"
          data-test="missions-tabs__achievements-button"
        >
          {tabLabels.achievements}{' '}
          {claimableAchievementCount > 0 && (
            <Badge
              className="bg-green-700 text-white tabular-nums"
              data-test="missions-tabs__claimable-indicator"
              aria-label={`${claimableAchievementCount} to claim`}
            >
              {claimableAchievementCount}
            </Badge>
          )}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="daily">
        {isAllDone ? (
          <Card data-test="missions-tabs__all-done-card">
            <AppEmptyState
              title="All done for today"
              description={`You finished every daily mission. Your streak is now ${countOf(missions.streak, 'day')}.`}
              icon={IconCheck}
            >
              <Button
                type="button"
                variant="outline"
                data-test="missions-tabs__see-achievements-button"
                onClick={() => selectTab('achievements')}
              >
                See achievements
              </Button>
            </AppEmptyState>
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {[...missions.streakBonuses, ...missions.dailies].map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                isRerollUsed={missions.isRerollUsed}
                maxStack={missions.maxStack}
              />
            ))}
            <MissionStreakCard
              streak={missions.streak}
              bonusEvery={missions.streakBonusEvery}
            />
          </div>
        )}
      </TabsContent>
      <TabsContent
        className="flex flex-col gap-6"
        value="achievements"
      >
        {missions.achievementGroups.map((group) => (
          <MissionAchievementGroup
            key={group.category}
            group={group}
            maxStack={missions.maxStack}
          />
        ))}
      </TabsContent>
    </Tabs>
  );
}
