import { useNavigate } from 'react-router';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiPost } from '@/shared/lib/api';
import type { Area } from '@/shared/lib/labels';
import { routes } from '@/shared/lib/routes';

/** Explores the area again, from outside its page, and goes there. */
export function useKeepExploring() {
  const navigate = useNavigate();
  const { running, run } = useRunningAction<'explore'>();

  const explore = (area: Area) =>
    run('explore', async () => {
      await apiPost(`/exploration/areas/${area}/explore`, {});
      await navigate(routes.exploreArea(area));
    });

  return { isExploring: running !== undefined, explore };
}
