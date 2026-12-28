import { computed, reactive, ref, watch } from 'vue';
import { apiPost, apiPut } from '@/shared/lib/api';
import type { KnownMove, PokemonDetails } from '../types/pokemon-details';
import { useReloadPokemon } from './usePokemonDetails';

export type ActiveMoveSlot = {
  number: number;
  move?: KnownMove;
};

export function useActiveMoves(pokemon: () => PokemonDetails) {
  const reloadPokemon = useReloadPokemon();
  const knownMoves = ref(pokemon().knownMoves);
  let lastSave: Promise<unknown> = Promise.resolve();

  watch(
    () => pokemon().knownMoves,
    (moves) => (knownMoves.value = moves),
  );

  const slots = computed<ActiveMoveSlot[]>(() =>
    Array.from({ length: pokemon().maxActiveMoves }, (_, index) => ({
      number: index + 1,
      move: knownMoves.value.find(({ slot }) => slot === index + 1),
    })),
  );

  const activeMoveIds = computed(() =>
    slots.value.flatMap(({ move }) => (move ? [move.id] : [])),
  );

  async function save(send: () => Promise<unknown>) {
    const currentSave = lastSave.then(send);

    lastSave = currentSave;

    try {
      await currentSave;
    } catch {
      if (lastSave !== currentSave) return;

      lastSave = reloadPokemon();
    }
  }

  function setActiveMove(moveId: string, slot: number) {
    const previousSlot =
      knownMoves.value.find(({ id }) => id === moveId)?.slot ?? null;

    if (previousSlot === slot) return;

    knownMoves.value = knownMoves.value.map((move) => {
      if (move.id === moveId) return { ...move, slot };

      return move.slot === slot ? { ...move, slot: previousSlot } : move;
    });

    void save(() =>
      apiPut(`/box/${pokemon().id}/active-moves/${slot}`, { moveId }),
    );
  }

  function reorderActiveMove(moveId: string, toIndex: number) {
    const moveIds = activeMoveIds.value.filter((id) => id !== moveId);

    moveIds.splice(toIndex, 0, moveId);

    knownMoves.value = knownMoves.value.map((move) =>
      move.slot === null
        ? move
        : { ...move, slot: moveIds.indexOf(move.id) + 1 },
    );

    void save(() =>
      apiPost(`/box/${pokemon().id}/active-moves/order`, { moveIds }),
    );
  }

  return reactive({
    knownMoves,
    slots,
    activeMoveIds,
    setActiveMove,
    reorderActiveMove,
  });
}
