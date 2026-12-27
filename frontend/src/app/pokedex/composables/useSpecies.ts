import { useRoute } from 'vue-router';
import { useApiData } from '@/shared/composables/useApiData';
import type { SpeciesDetails } from '../types/species';

export function useSpecies() {
  const route = useRoute();

  return useApiData<SpeciesDetails>(
    () => `/pokedex/species/${encodeURIComponent(String(route.params.slug))}`,
  );
}
