import { Card } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import { formatNumber } from '@/shared/lib/utils';
import type { PlayerProfile } from '../../types/player';

type PlayerStatGridProps = {
  player: PlayerProfile;
};

export function PlayerStatGrid({ player }: PlayerStatGridProps) {
  const hasClimbedTower = player.bestTowerFloor > 0;

  return (
    <div
      className="grid gap-4 sm:grid-cols-3"
      data-test="player-stat-grid"
    >
      <Card className="gap-1.5 p-4">
        <span className="text-xs text-muted-foreground">Pokédex</span>
        <span
          className="text-2xl font-bold tabular-nums"
          data-test="player-stat-grid__pokedex-count"
        >
          {formatNumber(player.pokedexCount)}{' '}
          <span className="text-base font-medium text-muted-foreground">
            / {formatNumber(player.speciesCount)}
          </span>
        </span>
        <Progress
          className="h-1.5"
          aria-label="Pokédex completion"
          value={player.pokedexPercentage}
        />
        <span className="text-xs text-muted-foreground tabular-nums">
          {player.pokedexPercentage}% of every species
        </span>
      </Card>
      <Card className="gap-1.5 p-4">
        <span className="text-xs text-muted-foreground">Shinies</span>
        <span
          className="text-2xl font-bold tabular-nums"
          data-test="player-stat-grid__shiny-count"
        >
          {formatNumber(player.shinyCount)}
        </span>
        <span className="text-xs text-muted-foreground">owned now</span>
      </Card>
      <Card className="gap-1.5 p-4">
        <span className="text-xs text-muted-foreground">
          Best Battle Tower floor
        </span>
        <span
          className="text-2xl font-bold tabular-nums"
          data-test="player-stat-grid__tower-floor"
        >
          {hasClimbedTower ? formatNumber(player.bestTowerFloor) : '—'}
        </span>
        <span className="text-xs text-muted-foreground">
          {hasClimbedTower ? 'Highest floor won' : 'Not climbed yet'}
        </span>
      </Card>
    </div>
  );
}
