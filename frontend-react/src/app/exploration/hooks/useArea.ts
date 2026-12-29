import { useNavigate, useParams } from 'react-router';
import { useApiData } from '@/shared/hooks/useApiData';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiPost } from '@/shared/lib/api';
import { routes } from '@/shared/lib/routes';
import type { ExploreAreaDetails } from '../types/exploration';

export function useArea() {
  const { area = '' } = useParams();
  const navigate = useNavigate();
  const path = `/exploration/areas/${encodeURIComponent(area)}`;

  const { data, hasFailed, isNotFound, reload } =
    useApiData<ExploreAreaDetails>(path);
  const { running, run } = useRunningAction<'explore' | 'battle'>(reload);

  const explore = () =>
    run('explore', async () => {
      await apiPost(`${path}/explore`, {});
      await reload();
    });

  const battle = () =>
    run('battle', async () => {
      await apiPost('/exploration/encounter/battle', {});
      await navigate(routes.battle());
    });

  return { data, hasFailed, isNotFound, reload, running, explore, battle };
}
