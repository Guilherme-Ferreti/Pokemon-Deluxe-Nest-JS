import {
  inject,
  provide,
  reactive,
  ref,
  toRef,
  type InjectionKey,
  type Reactive,
} from 'vue';
import { useSession } from '@/app/auth/composables/useSession';
import { useApiData } from '@/shared/composables/useApiData';
import { ApiConflictError, apiPost } from '@/shared/lib/api';
import type { Battle } from '../types/battle';

type BattleAction = 'turn' | 'switch' | 'send-out' | 'throw-ball' | 'forfeit';

type BattleActions = Reactive<{
  running: BattleAction | undefined;
  attack: (moveSlot: number) => Promise<boolean>;
  switchPokemon: (combatantIndex: number) => Promise<boolean>;
  sendOutPokemon: (combatantIndex: number) => Promise<boolean>;
  throwBall: (pokeballId: string) => Promise<boolean>;
  forfeit: () => Promise<boolean>;
  reload: () => Promise<void>;
}>;

const actionsKey: InjectionKey<BattleActions> = Symbol('battle-actions');

/** Loads the battle of the page, and lets the components in it act on it. */
export function useBattle() {
  const session = useSession();
  const battle = useApiData<Battle>(() => '/battle');
  const running = ref<BattleAction>();

  /** Tells whether the action was taken. One runs at a time. */
  async function act(action: BattleAction, input: object = {}) {
    if (running.value) return false;

    running.value = action;

    try {
      await apiPost(`/battle/${action}`, input);
      await battle.reload();
      addEarningsToMoney();

      return true;
    } catch (error) {
      if (error instanceof ApiConflictError) await battle.reload();

      return false;
    } finally {
      running.value = undefined;
    }
  }

  /** Only the action that wins the battle gets here with money earned. */
  function addEarningsToMoney() {
    const earned =
      (battle.data?.payout?.amount ?? 0) +
      (battle.data?.eliteFourRun?.championPrize ?? 0);

    if (earned === 0 || !session.user) return;

    session.setSessionUser({
      ...session.user,
      money: session.user.money + earned,
    });
  }

  provide(
    actionsKey,
    reactive({
      running,
      attack: (moveSlot: number) => act('turn', { moveSlot }),
      switchPokemon: (combatantIndex: number) =>
        act('switch', { combatantIndex }),
      sendOutPokemon: (combatantIndex: number) =>
        act('send-out', { combatantIndex }),
      throwBall: (pokeballId: string) => act('throw-ball', { pokeballId }),
      forfeit: () => act('forfeit'),
      reload: battle.reload,
    }),
  );

  return reactive({
    data: toRef(battle, 'data'),
    hasFailed: toRef(battle, 'hasFailed'),
    isNotFound: toRef(battle, 'isNotFound'),
    reload: battle.reload,
  });
}

export function useBattleActions() {
  const actions = inject(actionsKey);

  if (!actions) throw new Error('The battle is loaded by its page.');

  return actions;
}
