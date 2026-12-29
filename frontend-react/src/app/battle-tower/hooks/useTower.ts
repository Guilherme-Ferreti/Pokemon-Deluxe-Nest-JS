import { useRef } from 'react';
import { useNavigate } from 'react-router';
import { useApiData } from '@/shared/hooks/useApiData';
import { apiPost } from '@/shared/lib/api';
import { routes } from '@/shared/lib/routes';
import type { Tower, TowerActiveMember } from '../types/tower';
import { useTowerRun } from './useTowerRun';

/** Loads the Battle Tower, with the actions for the components of the page. */
export function useTower() {
  const navigate = useNavigate();
  const { data, hasFailed, reload, getData, setData } =
    useApiData<Tower>('/battle-tower');
  const run = useTowerRun({ onConflict: reload });
  const savingOrder = useRef<Promise<void>>(undefined);

  async function start(pokemonIds: string[]) {
    if (await run.start(pokemonIds)) await reload();
  }

  async function climb() {
    await savingOrder.current;

    if (await run.climb()) await navigate(routes.battle());
  }

  async function quit() {
    await savingOrder.current;

    const hasQuit = await run.quit();

    if (hasQuit) await reload();

    return hasQuit;
  }

  async function reorderTeam(team: TowerActiveMember[]) {
    const tower = getData();

    if (!tower?.activeRun) return;

    setData({ ...tower, activeRun: { ...tower.activeRun, team } });

    savingOrder.current ??= saveOrder().finally(() => {
      savingOrder.current = undefined;
    });

    await savingOrder.current;
  }

  /** Moves made while a save is running are sent together once it ends. */
  async function saveOrder() {
    const currentTeam = () => getData()?.activeRun?.team;
    let savedTeam: TowerActiveMember[] | undefined;

    try {
      for (
        let team = currentTeam();
        team && team !== savedTeam;
        team = currentTeam()
      ) {
        savedTeam = team;

        await apiPost('/battle-tower/run/order', {
          pokemonIds: team.map(({ pokemonId }) => pokemonId),
        });
      }
    } catch {
      await reload();
    }
  }

  return {
    data,
    hasFailed,
    reload,
    actions: { run, start, climb, quit, reorderTeam },
  };
}
