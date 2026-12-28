import { toast } from 'vue-sonner';
import { apiPost } from '@/shared/lib/api';
import type { OwnedTm, PokemonDetails } from '../types/pokemon-details';
import { usePokemonAction } from './usePokemonAction';

export function useTeachTm(
  pokemon: () => PokemonDetails,
  { onSuccess }: { onSuccess: () => void },
) {
  return usePokemonAction({
    send: ({ id }: OwnedTm) =>
      apiPost<void>(`/box/${pokemon().id}/teach-tm`, { moveId: id }),
    onSuccess: (_, { name }) => {
      onSuccess();

      toast.success('Move learned', {
        description: `${pokemon().name} learned ${name}.`,
      });
    },
  });
}
