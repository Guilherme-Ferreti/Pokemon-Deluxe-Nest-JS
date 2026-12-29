import { useApiData } from '@/shared/hooks/useApiData';
import type { ExploreAreas } from '../types/exploration';

export const useAreas = () => useApiData<ExploreAreas>('/exploration/areas');
