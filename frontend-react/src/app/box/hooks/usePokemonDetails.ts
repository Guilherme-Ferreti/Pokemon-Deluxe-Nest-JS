import { useParams } from 'react-router';
import { useApiData } from '@/shared/hooks/useApiData';
import type { PokemonDetails } from '../types/pokemon-details';

export function usePokemonDetails() {
  const { pokemonId = '' } = useParams();

  return useApiData<PokemonDetails>(`/box/${encodeURIComponent(pokemonId)}`);
}
