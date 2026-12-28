import { reactive, readonly, ref } from 'vue';
import { apiGet, countSentChanges } from '@/shared/lib/api';

const count = ref(0);
let changesWhenLoaded: number | undefined;

/** Missions only advance with something the player does, so other visits skip the request. */
async function loadCount() {
  const changes = countSentChanges();

  if (changes === changesWhenLoaded) return;

  changesWhenLoaded = changes;

  try {
    const claimable = await apiGet<{ count: number }>(
      '/missions/claimable-count',
    );

    count.value = claimable.count;
  } catch {
    changesWhenLoaded = undefined;
  }
}

function setCount(newCount: number) {
  count.value = newCount;
  changesWhenLoaded = countSentChanges();
}

export function useClaimableMissions() {
  return reactive({ count: readonly(count), loadCount, setCount });
}
