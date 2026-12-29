import { useNavigate } from 'react-router';
import { useApiData } from '@/shared/hooks/useApiData';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiPost } from '@/shared/lib/api';
import type { Region } from '@/shared/lib/labels';
import { routes } from '@/shared/lib/routes';
import type { GymRegion } from '../types/gym';
import { useEliteFourRun } from './useEliteFourRun';

/** Loads the gyms of a region, with the actions for the components of the page. */
export function useGyms(region: Region) {
  const navigate = useNavigate();
  const gyms = useApiData<GymRegion>(`/gyms/regions/${region}`);
  const eliteFour = useEliteFourRun({ onConflict: gyms.reload });
  const { running, run } = useRunningAction<'challenge'>(gyms.reload);

  // Until its own gyms are loaded, a region shows no gyms of another one.
  const data = gyms.data?.region === region ? gyms.data : undefined;

  const challenge = (leaderId: string, pokemonIds: string[]) =>
    run('challenge', async () => {
      await apiPost(`/gyms/${leaderId}/challenge`, { pokemonIds });
      await navigate(routes.battle());
    });

  async function startEliteFour() {
    if (await eliteFour.start(region)) await navigate(routes.battle());
  }

  async function continueEliteFour() {
    if (await eliteFour.continueRun()) await navigate(routes.battle());
  }

  return {
    data,
    hasFailed: gyms.hasFailed,
    reload: gyms.reload,
    actions: {
      party: data?.party ?? [],
      isBattleOngoing: !!data?.isBattleOngoing,
      isChallenging: running !== undefined,
      challenge,
      eliteFour,
      startEliteFour,
      continueEliteFour,
    },
  };
}
