import { Link, useNavigate } from 'react-router';
import { useTowerRun } from '@/app/battle-tower/hooks/useTowerRun';
import { useKeepExploring } from '@/app/exploration/hooks/useKeepExploring';
import { EliteFourQuitDialog } from '@/app/gyms/components/EliteFourQuitDialog';
import { useEliteFourRun } from '@/app/gyms/hooks/useEliteFourRun';
import { AppButton } from '@/shared/components/form/AppButton';
import { Button } from '@/shared/components/ui/button';
import type { Region } from '@/shared/lib/labels';
import { routes } from '@/shared/lib/routes';
import { useBattleActions } from '../../hooks/useBattleActions';
import type { Battle } from '../../types/battle';

type BattleResultActionsProps = {
  battle: Battle;
};

export function BattleResultActions({ battle }: BattleResultActionsProps) {
  const navigate = useNavigate();

  const actions = useBattleActions();

  const keepExploring = useKeepExploring();

  const eliteFour = useEliteFourRun({ onConflict: actions.reload });

  const tower = useTowerRun({ onConflict: actions.reload });

  function getActiveRun() {
    const { eliteFourRun } = battle;

    return eliteFourRun?.status === 'active' ? eliteFourRun : undefined;
  }

  const activeRun = getActiveRun();

  const { area } = battle;

  const gymsRegion = (battle.gym ?? battle.eliteFourRun)?.region;

  async function battleNextMember() {
    if (await eliteFour.continueRun()) await actions.reload();
  }

  async function climbNextFloor() {
    if (await tower.climb()) await actions.reload();
  }

  async function goToGyms(region: Region) {
    await navigate(routes.gyms({ region }));
  }

  return activeRun ? (
    <>
      <EliteFourQuitDialog
        run={eliteFour}
        region={activeRun.region}
        firstMemberName={activeRun.steps[0]!.name}
        onQuit={() => goToGyms(activeRun.region)}
      />
      <AppButton
        type="button"
        data-test="battle-result-actions__next-elite-four-button"
        loading={eliteFour.running === 'continue'}
        disabled={!!eliteFour.running}
        onClick={battleNextMember}
      >
        Next: {activeRun.steps.find(({ isCurrent }) => isCurrent)?.name}
      </AppButton>
    </>
  ) : battle.towerRun ? (
    <>
      <Button
        asChild
        variant={battle.towerRun.isActive ? 'outline' : 'default'}
      >
        <Link
          data-test="battle-result-actions__back-to-tower-link"
          to={routes.battleTower()}
        >
          Back to the Tower
        </Link>
      </Button>
      {battle.towerRun.isActive && (
        <AppButton
          type="button"
          data-test="battle-result-actions__next-floor-button"
          loading={tower.running === 'climb'}
          onClick={climbNextFloor}
        >
          Next floor
        </AppButton>
      )}
    </>
  ) : (
    <>
      <Button
        asChild
        variant={area || battle.trainer ? 'outline' : 'default'}
      >
        {battle.caughtPokemon ? (
          <Link
            data-test="battle-result-actions__view-pokemon-link"
            to={routes.boxPokemon(battle.caughtPokemon.id)}
          >
            View {battle.opponent.name}
          </Link>
        ) : (
          <Link to={routes.dashboard()}>Back to Dashboard</Link>
        )}
      </Button>
      {area ? (
        <AppButton
          type="button"
          data-test="battle-result-actions__keep-exploring-button"
          loading={keepExploring.isExploring}
          onClick={() => keepExploring.explore(area)}
        >
          Keep exploring
        </AppButton>
      ) : battle.type === 'trainer' ? (
        <Button asChild>
          <Link
            data-test="battle-result-actions__back-to-trainers-link"
            to={routes.trainers()}
          >
            Back to Trainers
          </Link>
        </Button>
      ) : battle.trainer ? (
        <Button asChild>
          <Link
            data-test="battle-result-actions__back-to-gyms-link"
            to={routes.gyms(gymsRegion && { region: gymsRegion })}
          >
            Back to Gyms
          </Link>
        </Button>
      ) : null}
    </>
  );
}
