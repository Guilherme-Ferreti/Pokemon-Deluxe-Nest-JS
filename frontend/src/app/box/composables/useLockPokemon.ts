import { toast } from 'vue-sonner';
import { apiPost } from '@/shared/lib/api';
import type { PokemonDetails } from '../types/pokemon-details';
import { usePokemonAction } from './usePokemonAction';

export function useLockPokemon(
  pokemon: () => PokemonDetails,
  { onSuccess }: { onSuccess: () => void },
) {
  return usePokemonAction({
    send: (isLocked: boolean) =>
      apiPost<void>(`/box/${pokemon().id}/lock`, { isLocked }),
    onSuccess: (_, isLocked) => {
      const { name } = pokemon();

      onSuccess();

      toast.success(isLocked ? 'Locked' : 'Unlocked', {
        description: isLocked
          ? `${name} can't be released or traded until you unlock it.`
          : `${name} can be released and traded again.`,
      });
    },
  });
}
