import { reactive, toRef } from 'vue';
import { useApiData } from '@/shared/composables/useApiData';
import { apiPost } from '@/shared/lib/api';
import type { Party, PartyMember } from '../types/party';

export function useParty() {
  const party = useApiData<Party>(() => '/party');
  let isSaving = false;

  async function moveMember(fromIndex: number, toIndex: number) {
    if (!party.data || fromIndex === toIndex) return;

    const members = [...party.data.members];

    members.splice(toIndex, 0, ...members.splice(fromIndex, 1));
    party.data = { ...party.data, members };

    await saveOrder();
  }

  /** Moves made while a save is running are sent together once it ends. */
  async function saveOrder() {
    if (isSaving) return;

    isSaving = true;

    try {
      let savedMembers: PartyMember[] | undefined;

      while (party.data && party.data.members !== savedMembers) {
        savedMembers = party.data.members;

        await apiPost('/party/order', {
          pokemonIds: savedMembers.map(({ id }) => id),
        });
      }
    } catch {
      await party.reload();
    } finally {
      isSaving = false;
    }
  }

  return reactive({
    data: toRef(party, 'data'),
    hasFailed: toRef(party, 'hasFailed'),
    reload: party.reload,
    moveMember,
  });
}
