import {
  inject,
  provide,
  reactive,
  toRef,
  type InjectionKey,
  type Reactive,
} from 'vue';
import { useRouter } from 'vue-router';
import { useApiData } from '@/shared/composables/useApiData';
import { apiPost } from '@/shared/lib/api';
import type { Tower, TowerActiveMember } from '../types/tower';
import { useTowerRun } from './useTowerRun';

type TowerActions = Reactive<{
  run: ReturnType<typeof useTowerRun>;
  start: (pokemonIds: string[]) => Promise<void>;
  climb: () => Promise<void>;
  quit: () => Promise<boolean>;
  reorderTeam: (team: TowerActiveMember[]) => Promise<void>;
}>;

const actionsKey: InjectionKey<TowerActions> = Symbol('tower-actions');

/** Loads the Battle Tower, and lets the components of the page climb it. */
export function useTower() {
  const router = useRouter();
  const tower = useApiData<Tower>(() => '/battle-tower');
  const run = useTowerRun({ onConflict: tower.reload });
  let savingOrder: Promise<void> | undefined;

  async function start(pokemonIds: string[]) {
    if (await run.start(pokemonIds)) await tower.reload();
  }

  async function climb() {
    await savingOrder;

    if (await run.climb()) await router.push({ name: 'battle' });
  }

  async function quit() {
    await savingOrder;

    const hasQuit = await run.quit();

    if (hasQuit) await tower.reload();

    return hasQuit;
  }

  async function reorderTeam(team: TowerActiveMember[]) {
    if (!tower.data?.activeRun) return;

    tower.data = {
      ...tower.data,
      activeRun: { ...tower.data.activeRun, team },
    };
    savingOrder ??= saveOrder().finally(() => (savingOrder = undefined));

    await savingOrder;
  }

  /** Moves made while a save is running are sent together once it ends. */
  async function saveOrder() {
    let savedTeam: TowerActiveMember[] | undefined;

    try {
      while (tower.data?.activeRun && tower.data.activeRun.team !== savedTeam) {
        savedTeam = tower.data.activeRun.team;

        await apiPost('/battle-tower/run/order', {
          pokemonIds: savedTeam.map(({ pokemonId }) => pokemonId),
        });
      }
    } catch {
      await tower.reload();
    }
  }

  provide(actionsKey, reactive({ run, start, climb, quit, reorderTeam }));

  return reactive({
    data: toRef(tower, 'data'),
    hasFailed: toRef(tower, 'hasFailed'),
    reload: tower.reload,
  });
}

export function useTowerActions() {
  const actions = inject(actionsKey);

  if (!actions) throw new Error('The Battle Tower is loaded by its page.');

  return actions;
}
