import { useRoute } from 'vue-router';
import { useApiData } from '@/shared/composables/useApiData';
import type { PlayerProfile } from '../types/player';

export function usePlayer() {
  const route = useRoute();

  return useApiData<PlayerProfile>(
    () => `/players/${encodeURIComponent(String(route.params.playerId))}`,
  );
}
