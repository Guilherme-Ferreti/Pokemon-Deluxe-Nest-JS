import { apiPost } from '@/shared/lib/api';
import type { BoostResult, PokemonDetails } from '../types/pokemon-details';
import { usePokemonAction } from './usePokemonAction';

type BoostInput = {
  maxStones: number;
  targetBoost?: number;
};

export function useBoostPokemon(
  pokemon: () => PokemonDetails,
  { onSuccess }: { onSuccess: (result: BoostResult) => void },
) {
  return usePokemonAction({
    send: (input: BoostInput) =>
      apiPost<BoostResult>(`/box/${pokemon().id}/boost`, input),
    onSuccess,
  });
}
