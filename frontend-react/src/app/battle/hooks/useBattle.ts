import { addSessionMoney } from '@/app/auth/lib/session';
import { useApiData } from '@/shared/hooks/useApiData';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiPost } from '@/shared/lib/api';
import type { Battle } from '../types/battle';
import type { BattleAction } from './useBattleActions';

/** Loads the battle of the page, with the actions for the components in it. */
export function useBattle() {
  const { data, hasFailed, isNotFound, reload, getData } =
    useApiData<Battle>('/battle');
  const { running, run } = useRunningAction<BattleAction>(reload);

  const act = (action: BattleAction, input: object = {}) =>
    run(action, async () => {
      await apiPost(`/battle/${action}`, input);
      await reload();
      addEarningsToMoney();
    });

  /** Only the action that wins the battle gets here with money earned. */
  function addEarningsToMoney() {
    const battle = getData();
    const earned =
      (battle?.payout?.amount ?? 0) +
      (battle?.eliteFourRun?.championPrize ?? 0);

    if (earned > 0) addSessionMoney(earned);
  }

  return {
    data,
    hasFailed,
    isNotFound,
    reload,
    actions: {
      running,
      attack: (moveSlot: number) => act('turn', { moveSlot }),
      switchPokemon: (combatantIndex: number) =>
        act('switch', { combatantIndex }),
      sendOutPokemon: (combatantIndex: number) =>
        act('send-out', { combatantIndex }),
      throwBall: (pokeballId: string) => act('throw-ball', { pokeballId }),
      forfeit: () => act('forfeit'),
      reload,
    },
  };
}
