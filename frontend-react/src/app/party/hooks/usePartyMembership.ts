import { useState } from 'react';
import { toast } from 'sonner';
import { useApiData } from '@/shared/hooks/useApiData';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiDelete, apiPost } from '@/shared/lib/api';
import type { Party, PartyMember } from '../types/party';

type Pokemon = Pick<PartyMember, 'id' | 'name'>;

type PartyMembershipOptions = {
  onChanged: () => unknown;
};

export function usePartyMembership({ onChanged }: PartyMembershipOptions) {
  const { data, reload } = useApiData<Party>('/party');
  const { running, run } = useRunningAction<'change'>(refresh);
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon>();
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [isSwapDialogOpen, setIsSwapDialogOpen] = useState(false);

  const isFull = !!data && data.members.length >= data.maxSize;

  async function refresh() {
    setIsRemoveDialogOpen(false);
    setIsSwapDialogOpen(false);

    await Promise.all([reload(), onChanged()]);
  }

  async function addPokemon(pokemon: Pokemon) {
    setSelectedPokemon(pokemon);

    if (isFull) {
      setIsSwapDialogOpen(true);

      return;
    }

    await run('change', async () => {
      await apiPost(`/party/pokemon/${pokemon.id}`, {});

      toast.success('Added to party', {
        description: `${pokemon.name} joined your party.`,
      });

      await refresh();
    });
  }

  function askToRemovePokemon(pokemon: Pokemon) {
    setSelectedPokemon(pokemon);
    setIsRemoveDialogOpen(true);
  }

  const removePokemon = (pokemon: Pokemon) =>
    run('change', async () => {
      await apiDelete(`/party/pokemon/${pokemon.id}`);

      toast.success('Removed from party', {
        description: `${pokemon.name} went to your Box.`,
      });

      await refresh();
    });

  const swapPokemon = (joining: Pokemon, leaving: Pokemon) =>
    run('change', async () => {
      await apiPost('/party/pokemon/swap', {
        joiningPokemonId: joining.id,
        leavingPokemonId: leaving.id,
      });

      toast.success('Added to party', {
        description: `${joining.name} joined your party and ${leaving.name} went to your Box.`,
      });

      await refresh();
    });

  return {
    data,
    hasOneMember: data?.members.length === 1,
    selectedPokemon,
    isRemoveDialogOpen,
    setIsRemoveDialogOpen,
    isSwapDialogOpen,
    setIsSwapDialogOpen,
    isChanging: running !== undefined,
    addPokemon,
    askToRemovePokemon,
    removePokemon,
    swapPokemon,
  };
}
