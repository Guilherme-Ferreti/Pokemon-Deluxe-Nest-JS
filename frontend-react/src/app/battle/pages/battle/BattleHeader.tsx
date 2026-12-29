import { TrainerAvatar } from '@/shared/components/game/TrainerAvatar';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { pokemonTypeLabels, regionLabels } from '@/shared/lib/labels';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { formatNumber } from '@/shared/lib/utils';
import type { Battle } from '../../types/battle';
import { EliteFourSteps } from './EliteFourSteps';

type BattleHeaderProps = {
  battle: Battle;
};

export function BattleHeader({ battle }: BattleHeaderProps) {
  function getTitle() {
    const { towerRun, trainer } = battle;

    return towerRun
      ? `Battle Tower · Floor ${formatNumber(towerRun.floor)}`
      : (trainer?.name ?? 'Wild battle');
  }

  const title = getTitle();

  function getDescription() {
    const { trainer, gym, eliteFourRun, towerRun, opponent } = battle;

    if (gym) {
      const type = gym.type ? ` · ${pokemonTypeLabels[gym.type]}` : '';

      return `${regionLabels[gym.region]} Gym ${gym.position}${type}`;
    }

    if (eliteFourRun) {
      const { region, battleNumber, steps } = eliteFourRun;

      return `${regionLabels[region]} Elite Four · battle ${battleNumber} of ${steps.length}`;
    }

    if (towerRun && trainer) return trainer.name;

    return trainer ? 'Trainer battle' : `A wild ${opponent.name} appeared`;
  }

  const description = getDescription();

  usePageTitle(title);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {battle.trainer ? <TrainerAvatar name={battle.trainer.name} /> : null}
        <AppPageHeader
          title={title}
          description={`${description} · Turn ${battle.turn}`}
        />
      </div>
      {battle.eliteFourRun ? (
        <EliteFourSteps steps={battle.eliteFourRun.steps} />
      ) : null}
    </div>
  );
}
