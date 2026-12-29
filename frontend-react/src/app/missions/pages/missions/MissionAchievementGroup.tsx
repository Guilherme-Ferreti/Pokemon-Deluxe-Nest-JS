import { useId } from 'react';
import { Card } from '@/shared/components/ui/card';
import type { MissionAchievementGroup } from '../../types/missions';
import { MissionAchievementRow } from './MissionAchievementRow';

type MissionAchievementGroupProps = {
  group: MissionAchievementGroup;
  maxStack: number;
};

const labels = {
  catching: 'Catching',
  battling: 'Battling',
  collection: 'Collection',
};

export function MissionAchievementGroup({
  group,
  maxStack,
}: MissionAchievementGroupProps) {
  const titleId = useId();

  return (
    <section
      className="flex flex-col gap-2"
      aria-labelledby={titleId}
      data-test={`mission-${group.category}-group`}
    >
      <div className="flex items-center justify-between gap-4">
        <h2
          className="text-base font-semibold"
          id={titleId}
        >
          {labels[group.category]}
        </h2>
        <span className="text-sm text-muted-foreground tabular-nums">
          {group.achievements.filter(({ isCompleted }) => isCompleted).length} /{' '}
          {group.achievements.length}
        </span>
      </div>
      <Card className="gap-0 divide-y py-0">
        {group.achievements.map((mission, index) => (
          <MissionAchievementRow
            key={mission.id}
            mission={mission}
            maxStack={maxStack}
            data-test={`mission-${group.category}-${index + 1}-row`}
          />
        ))}
      </Card>
    </section>
  );
}
