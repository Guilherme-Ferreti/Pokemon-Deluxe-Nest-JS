import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { apiPost } from '@/shared/lib/api';
import type { Area } from '@/shared/lib/labels';

/** Explores the area again, from outside its page, and goes there. */
export function useKeepExploring() {
  const router = useRouter();
  const isExploring = ref(false);

  async function explore(area: Area) {
    if (isExploring.value) return;

    isExploring.value = true;

    try {
      await apiPost(`/exploration/areas/${area}/explore`, {});
      await router.push({ name: 'explore-area', params: { area } });
    } catch {
      // The API client already told the player what went wrong.
    } finally {
      isExploring.value = false;
    }
  }

  return reactive({ isExploring, explore });
}
