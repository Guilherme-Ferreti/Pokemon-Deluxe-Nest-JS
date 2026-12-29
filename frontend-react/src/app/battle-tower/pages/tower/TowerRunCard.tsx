import { AppButton } from '@/shared/components/form/AppButton';
import { HpProgress } from '@/shared/components/game/HpProgress';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import { countOf, formatNumber } from '@/shared/lib/utils';
import { useTeamOrder } from '../../hooks/useTeamOrder';
import { useTowerActions } from '../../hooks/useTowerActions';
import type { TowerActiveRun } from '../../types/tower';
import { TowerQuitDialog } from './TowerQuitDialog';
import { TowerTeamSlot } from './TowerTeamSlot';

type TowerRunCardProps = {
  run: TowerActiveRun;
  topFloor: number;
  isBattleOngoing: boolean;
};

export function TowerRunCard({
  run,
  topFloor,
  isBattleOngoing,
}: TowerRunCardProps) {
  const actions = useTowerActions();

  const order = useTeamOrder(run.team, actions.reorderTeam);

  const leadIndex = run.team.findIndex(({ currentHp }) => currentHp > 0);

  const goal = Math.min(run.nextCheckpoint, topFloor);

  function getProgress() {
    const { floorsClimbed, previousCheckpoint } = run;

    return (
      ((floorsClimbed - previousCheckpoint) / (goal - previousCheckpoint)) * 100
    );
  }

  const progress = getProgress();

  return (
    <Card data-test="tower-run-card">
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">
              {run.isInBattle ? 'Current floor' : 'Next floor'}
            </span>
            <strong
              className="text-5xl font-bold tabular-nums"
              data-test="tower-run-card__floor-indicator"
            >
              {formatNumber(run.floor)}
            </strong>
          </div>
          <div className="flex max-w-md min-w-0 flex-[1_1_16rem] flex-col gap-1.5">
            <span className="text-sm">
              {goal === topFloor ? (
                <>Top floor: {formatNumber(goal)}</>
              ) : (
                <>Checkpoint at floor {formatNumber(goal)}: full heal</>
              )}
            </span>
            <Progress
              aria-label="Progress to the next checkpoint"
              value={progress}
            />
            <span className="text-xs text-muted-foreground tabular-nums">
              Opponents: {run.opponentTeamSize} Pokémon at Lv{' '}
              {run.opponentLevel}{' '}
              {run.opponentBoost > 0 && <>+{run.opponentBoost}</>}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              This run: {countOf(run.floorsClimbed, 'floor')},{' '}
              {countOf(run.battlePointsEarned, 'Battle Point')}. Points and XP
              are paid when it ends.
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <strong className="text-sm">Your team, in sending-out order</strong>
          <span className="text-xs text-muted-foreground">
            {run.isInBattle
              ? 'Finish your Tower battle to change the order.'
              : 'The first Pokémon with HP left leads the next floor.'}
          </span>
        </div>
        <ol
          className="grid grid-cols-1 gap-2 @2xl/main-content:grid-cols-2"
          aria-label="Your Tower team in sending-out order"
        >
          {run.team.map((member, index) => (
            <TowerTeamSlot
              key={member.pokemonId}
              pokemon={member}
              position={index + 1}
              isLast={index === run.team.length - 1}
              isLead={index === leadIndex}
              isFainted={member.currentHp === 0}
              canMove={!run.isInBattle && !actions.run.running}
              onMoveEarlier={() => order.move(index, index - 1)}
              onMoveLater={() => order.move(index, index + 1)}
              onDragStart={() => order.setDraggedIndex(index)}
              onDragEnd={() => order.setDraggedIndex(undefined)}
              onDrop={() => order.dropOn(index)}
            >
              <span className="flex items-center gap-2">
                <HpProgress
                  percentage={(member.currentHp / member.maxHp) * 100}
                  label={`${member.name} HP`}
                />
                <span className="text-right text-xs whitespace-nowrap text-muted-foreground tabular-nums sm:min-w-18">
                  {member.currentHp === 0
                    ? 'Fainted'
                    : `${member.currentHp} / ${member.maxHp}`}
                </span>
              </span>
            </TowerTeamSlot>
          ))}
        </ol>
        <p className="text-xs text-muted-foreground">
          This is your team as it was when the run started: levels, boosts and
          moves gained elsewhere count from your next run.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <AppButton
            type="button"
            size="lg"
            data-test="tower-run-card__next-battle-button"
            loading={actions.run.running === 'climb'}
            disabled={isBattleOngoing || !!actions.run.running}
            onClick={actions.climb}
          >
            Next battle
          </AppButton>
          <TowerQuitDialog run={run} />
        </div>
      </CardContent>
    </Card>
  );
}
