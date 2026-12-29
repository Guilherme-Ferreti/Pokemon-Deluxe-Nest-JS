import { useNavigate } from 'react-router';
import { useApiData } from '@/shared/hooks/useApiData';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiPost } from '@/shared/lib/api';
import { routes } from '@/shared/lib/routes';
import type { TrainerList } from '../types/trainer';

/** Loads the trainers of the page, with the challenge for its components. */
export function useTrainers() {
  const navigate = useNavigate();
  const { data, hasFailed, reload } = useApiData<TrainerList>('/trainers');
  const { running: challengedId, run } = useRunningAction<string>(reload);

  const start = (trainerId: string) =>
    run(trainerId, async () => {
      await apiPost(`/trainers/${trainerId}/challenge`, {});
      await navigate(routes.battle());
    });

  return {
    data,
    hasFailed,
    reload,
    challenge: {
      isBlocked: !!data?.isBattleOngoing || !!challengedId,
      challengedId,
      start,
    },
  };
}
