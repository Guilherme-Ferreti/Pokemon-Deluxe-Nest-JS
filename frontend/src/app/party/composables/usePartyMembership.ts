import { computed, reactive, ref, shallowRef, toRef } from 'vue';
import { toast } from 'vue-sonner';
import { useApiData } from '@/shared/composables/useApiData';
import { ApiConflictError, apiDelete, apiPost } from '@/shared/lib/api';
import type { Party, PartyMember } from '../types/party';

type Pokemon = Pick<PartyMember, 'id' | 'name'>;

type PartyMembershipOptions = {
  onChanged: () => unknown;
};

export function usePartyMembership({ onChanged }: PartyMembershipOptions) {
  const party = useApiData<Party>(() => '/party');
  const selectedPokemon = shallowRef<Pokemon>();
  const isRemoveDialogOpen = ref(false);
  const isSwapDialogOpen = ref(false);
  const isChanging = ref(false);

  const hasOneMember = computed(() => party.data?.members.length === 1);
  const isFull = computed(
    () => !!party.data && party.data.members.length >= party.data.maxSize,
  );

  async function change(action: () => Promise<void>) {
    if (isChanging.value) return;

    isChanging.value = true;

    try {
      await action();
      await refresh();
    } catch (error) {
      if (error instanceof ApiConflictError) await refresh();
    } finally {
      isChanging.value = false;
    }
  }

  async function refresh() {
    isRemoveDialogOpen.value = false;
    isSwapDialogOpen.value = false;

    await Promise.all([party.reload(), onChanged()]);
  }

  async function addPokemon(pokemon: Pokemon) {
    selectedPokemon.value = pokemon;

    if (isFull.value) {
      isSwapDialogOpen.value = true;

      return;
    }

    await change(async () => {
      await apiPost(`/party/pokemon/${pokemon.id}`, {});

      toast.success('Added to party', {
        description: `${pokemon.name} joined your party.`,
      });
    });
  }

  function askToRemovePokemon(pokemon: Pokemon) {
    selectedPokemon.value = pokemon;
    isRemoveDialogOpen.value = true;
  }

  const removePokemon = (pokemon: Pokemon) =>
    change(async () => {
      await apiDelete(`/party/pokemon/${pokemon.id}`);

      toast.success('Removed from party', {
        description: `${pokemon.name} went to your Box.`,
      });
    });

  const swapPokemon = (joining: Pokemon, leaving: Pokemon) =>
    change(async () => {
      await apiPost('/party/pokemon/swap', {
        joiningPokemonId: joining.id,
        leavingPokemonId: leaving.id,
      });

      toast.success('Added to party', {
        description: `${joining.name} joined your party and ${leaving.name} went to your Box.`,
      });
    });

  return reactive({
    data: toRef(party, 'data'),
    hasOneMember,
    selectedPokemon,
    isRemoveDialogOpen,
    isSwapDialogOpen,
    isChanging,
    addPokemon,
    askToRemovePokemon,
    removePokemon,
    swapPokemon,
  });
}
