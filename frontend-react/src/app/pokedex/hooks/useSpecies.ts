import { useParams } from 'react-router';
import { useApiData } from '@/shared/hooks/useApiData';
import type { SpeciesDetails } from '../types/species';

export function useSpecies() {
  const { slug = '' } = useParams();

  return useApiData<SpeciesDetails>(
    `/pokedex/species/${encodeURIComponent(slug)}`,
  );
}
