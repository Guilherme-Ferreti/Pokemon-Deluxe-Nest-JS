import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';
import { ApiConflictError, apiDelete } from '@/shared/lib/api';
import type { PokemonDetails } from '../types/pokemon-details';
import { useReloadPokemon } from './usePokemonDetails';

export function useReleasePokemon() {
  const router = useRouter();
  const reloadPokemon = useReloadPokemon();
  const isReleasing = ref(false);

  async function release({ id, name }: Pick<PokemonDetails, 'id' | 'name'>) {
    if (isReleasing.value) return;

    isReleasing.value = true;

    try {
      await apiDelete(`/box/${id}`);

      toast.success('Released', { description: `${name} was released.` });

      await router.push({ name: 'box' });
    } catch (error) {
      if (error instanceof ApiConflictError) await reloadPokemon();
    } finally {
      isReleasing.value = false;
    }
  }

  return reactive({ isReleasing, release });
}
