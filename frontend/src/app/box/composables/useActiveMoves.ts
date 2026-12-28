import { computed, reactive, ref, watch } from 'vue';
import { apiPost } from '@/shared/lib/api';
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

  /** One at a time and in order; when one fails, those after it are dropped. */
  async function save(path: string, data: object) {
    const currentSave = lastSave.then(() =>
      apiPost(`/box/${pokemon().id}/${path}`, data),
    );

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

    void save('active-moves', { moveId, slot });
  }

  function reorderActiveMove(moveId: string, toIndex: number) {
    const moveIds = activeMoveIds.value.filter((id) => id !== moveId);

    moveIds.splice(toIndex, 0, moveId);

    knownMoves.value = knownMoves.value.map((move) =>
      move.slot === null
        ? move
        : { ...move, slot: moveIds.indexOf(move.id) + 1 },
    );

    void save('active-moves/order', { moveIds });
  }

  return reactive({
    knownMoves,
    slots,
    activeMoveIds,
    setActiveMove,
    reorderActiveMove,
  });
}
