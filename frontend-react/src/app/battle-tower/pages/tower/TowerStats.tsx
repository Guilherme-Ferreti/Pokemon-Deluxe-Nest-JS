import { Card } from '@/shared/components/ui/card';
import { formatNumber } from '@/shared/lib/utils';
import type { Tower } from '../../types/tower';

type TowerStatsProps = {
  tower: Tower;
};

export function TowerStats({ tower }: TowerStatsProps) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:max-w-md"
      data-test="tower-stats"
    >
      <Card className="gap-1.5 p-4">
        <span className="text-xs text-muted-foreground">Best floor</span>
        <strong
          className="text-2xl tabular-nums"
          data-test="tower-stats__best-floor-indicator"
        >
          {formatNumber(tower.bestTowerFloor)}
        </strong>
      </Card>
      <Card className="gap-1.5 p-4">
        <span className="text-xs text-muted-foreground">Battle Points</span>
        <strong
          className="text-2xl tabular-nums"
          data-test="tower-stats__battle-points-indicator"
        >
          {formatNumber(tower.battlePoints)}
        </strong>
      </Card>
    </div>
  );
}
