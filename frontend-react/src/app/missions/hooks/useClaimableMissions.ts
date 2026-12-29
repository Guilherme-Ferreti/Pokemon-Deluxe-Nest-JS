import { create } from 'zustand';
import { apiGet, countSentChanges } from '@/shared/lib/api';

const useStore = create(() => ({ count: 0 }));

let changesWhenLoaded: number | undefined;

/** Missions only advance with something the player does, so other visits skip the request. */
async function loadCount() {
  const changes = countSentChanges();

  if (changes === changesWhenLoaded) return;

  changesWhenLoaded = changes;

  try {
    const { count } = await apiGet<{ count: number }>(
      '/missions/claimable-count',
    );

    useStore.setState({ count });
  } catch {
    changesWhenLoaded = undefined;
  }
}

export function setClaimableCount(count: number) {
  useStore.setState({ count });
  changesWhenLoaded = countSentChanges();
}

export function useClaimableMissions() {
  const { count } = useStore();

  return { count, loadCount };
}
