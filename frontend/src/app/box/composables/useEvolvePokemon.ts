import { toast } from 'vue-sonner';
import { apiPost } from '@/shared/lib/api';
import type { EvolutionOption, PokemonDetails } from '../types/pokemon-details';
import { usePokemonAction } from './usePokemonAction';

export function useEvolvePokemon(
  pokemon: () => PokemonDetails,
  { onSuccess }: { onSuccess: () => void },
) {
  return usePokemonAction({
    send: ({ id }: EvolutionOption) =>
      apiPost<void>(`/box/${pokemon().id}/evolve`, { speciesEvolutionId: id }),
    onSuccess: (_, { name }) => {
      onSuccess();

      toast.success('Evolved!', {
        description: `Your ${pokemon().name} evolved into ${name}.`,
      });
    },
  });
}
