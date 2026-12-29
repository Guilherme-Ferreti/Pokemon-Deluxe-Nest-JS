import { useRef } from 'react';
import { useApiData } from '@/shared/hooks/useApiData';
import { apiPost } from '@/shared/lib/api';
import type { Party, PartyMember } from '../types/party';

export function useParty() {
  const { data, hasFailed, reload, getData, setData } =
    useApiData<Party>('/party');
  const isSaving = useRef(false);

  async function moveMember(fromIndex: number, toIndex: number) {
    const party = getData();

    if (!party || fromIndex === toIndex) return;

    const members = [...party.members];

    members.splice(toIndex, 0, ...members.splice(fromIndex, 1));
    setData({ ...party, members });

    await saveOrder();
  }

  /** Moves made while a save is running are sent together once it ends. */
  async function saveOrder() {
    if (isSaving.current) return;

    isSaving.current = true;

    const currentMembers = () => getData()?.members;
    let savedMembers: PartyMember[] | undefined;

    try {
      for (
        let members = currentMembers();
        members && members !== savedMembers;
        members = currentMembers()
      ) {
        savedMembers = members;

        await apiPost('/party/order', {
          pokemonIds: members.map(({ id }) => id),
        });
      }
    } catch {
      await reload();
    } finally {
      isSaving.current = false;
    }
  }

  return { data, hasFailed, reload, moveMember };
}
