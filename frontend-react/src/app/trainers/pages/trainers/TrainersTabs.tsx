import { IconSearch } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { BattleInProgressNotice } from '@/shared/components/game/BattleInProgressNotice';
import { Card } from '@/shared/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/hooks/useTabInUrl';
import { toOptions, trainerCategoryLabels } from '@/shared/lib/labels';
import type { TrainerList } from '../../types/trainer';
import { TrainerRow } from './TrainerRow';

type TrainersTabsProps = {
  list: TrainerList;
  search: string;
};

const tabLabels = { all: 'All', ...trainerCategoryLabels };

export function TrainersTabs({ list, search }: TrainersTabsProps) {
  const [selectedTab, selectTab] = useTabInUrl(tabLabels, 'all');

  function getShownTrainers() {
    const term = search.trim().toLowerCase();

    return list.trainers.filter(
      ({ name, category }) =>
        (selectedTab === 'all' || category === selectedTab) &&
        name.toLowerCase().includes(term),
    );
  }

  const shownTrainers = getShownTrainers();

  return (
    <Tabs
      className="gap-4"
      value={selectedTab}
      onValueChange={selectTab}
      data-test="trainers-tabs"
    >
      <TabsList className="h-auto max-w-full flex-wrap justify-start">
        {toOptions(tabLabels).map(({ value: tab, label }) => (
          <TabsTrigger
            key={tab}
            value={tab}
            data-test={`trainers-tabs__${tab}-button`}
          >
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {list.isBattleOngoing && (
        <BattleInProgressNotice description="Finish it before challenging a trainer." />
      )}
      {shownTrainers.length > 0 ? (
        <Card
          className="gap-0 divide-y py-0"
          data-test="trainers-list"
        >
          {shownTrainers.map((trainer) => (
            <TrainerRow
              key={trainer.id}
              trainer={trainer}
            />
          ))}
        </Card>
      ) : (
        <Card className="py-0">
          <AppEmptyState
            title="No trainers match your search"
            description="Try another name, or another tab."
            data-test="trainers__empty-state"
            icon={IconSearch}
          />
        </Card>
      )}
    </Tabs>
  );
}
