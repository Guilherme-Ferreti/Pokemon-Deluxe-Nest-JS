import { reactive, ref, toRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useApiData } from '@/shared/composables/useApiData';
import { ApiConflictError, apiPost } from '@/shared/lib/api';
import type { ExploreAreaDetails } from '../types/exploration';

export function useArea() {
  const route = useRoute();
  const router = useRouter();
  const path = () =>
    `/exploration/areas/${encodeURIComponent(String(route.params.area))}`;

  const area = useApiData<ExploreAreaDetails>(path);
  const running = ref<'explore' | 'battle'>();

  async function run(action: 'explore' | 'battle', send: () => Promise<void>) {
    if (running.value) return;

    running.value = action;

    try {
      await send();
    } catch (error) {
      if (error instanceof ApiConflictError) await area.reload();
    } finally {
      running.value = undefined;
    }
  }

  const explore = () =>
    run('explore', async () => {
      await apiPost(`${path()}/explore`, {});
      await area.reload();
    });

  const battle = () =>
    run('battle', async () => {
      await apiPost('/exploration/encounter/battle', {});
      await router.push({ name: 'battle' });
    });

  return reactive({
    data: toRef(area, 'data'),
    hasFailed: toRef(area, 'hasFailed'),
    isNotFound: toRef(area, 'isNotFound'),
    reload: area.reload,
    running,
    explore,
    battle,
  });
}
