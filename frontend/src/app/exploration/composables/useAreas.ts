import { useApiData } from '@/shared/composables/useApiData';
import type { ExploreAreas } from '../types/exploration';

export function useAreas() {
  return useApiData<ExploreAreas>(() => '/exploration/areas');
}
