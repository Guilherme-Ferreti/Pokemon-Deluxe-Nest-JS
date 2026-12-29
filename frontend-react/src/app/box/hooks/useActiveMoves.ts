import { useLayoutEffect, useRef } from 'react';
import { useLiveState } from '@/shared/hooks/useLiveState';
import { apiPost, apiPut } from '@/shared/lib/api';
import type { KnownMove, PokemonDetails } from '../types/pokemon-details';
import { useReloadPokemon } from './useReloadPokemon';

export type ActiveMoveSlot = {
  number: number;
  move?: KnownMove;
};

const toSlots = (knownMoves: KnownMove[], count: number): ActiveMoveSlot[] =>
  Array.from({ length: count }, (_, index) => ({
    number: index + 1,
    move: knownMoves.find(({ slot }) => slot === index + 1),
  }));

const toMoveIds = (slots: ActiveMoveSlot[]) =>
  slots.flatMap(({ move }) => (move ? [move.id] : []));

/** Changes show before they're saved. */
export function useActiveMoves(pokemon: PokemonDetails) {
  const reloadPokemon = useReloadPokemon();
  const [knownMoves, setKnownMoves, getKnownMoves] = useLiveState(
    pokemon.knownMoves,
  );
  const lastSave = useRef<Promise<unknown>>(Promise.resolve());

  useLayoutEffect(() => {
    setKnownMoves(pokemon.knownMoves);
  }, [pokemon.knownMoves, setKnownMoves]);

  const slots = toSlots(knownMoves, pokemon.maxActiveMoves);

  /** One at a time. If one fails, only the last one reloads what was saved. */
  async function save(send: () => Promise<unknown>) {
    const currentSave = lastSave.current.then(send);

    lastSave.current = currentSave;

    try {
      await currentSave;
    } catch {
      if (lastSave.current !== currentSave) return;

      lastSave.current = reloadPokemon();
    }
  }

  function setActiveMove(moveId: string, slot: number) {
    const previousSlot =
      getKnownMoves().find(({ id }) => id === moveId)?.slot ?? null;

    if (previousSlot === slot) return;

    setKnownMoves(
      getKnownMoves().map((move) => {
        if (move.id === moveId) return { ...move, slot };

        return move.slot === slot ? { ...move, slot: previousSlot } : move;
      }),
    );

    void save(() =>
      apiPut(`/box/${pokemon.id}/active-moves/${slot}`, { moveId }),
    );
  }

  function reorderActiveMove(moveId: string, toIndex: number) {
    const moveIds = toMoveIds(
      toSlots(getKnownMoves(), pokemon.maxActiveMoves),
    ).filter((id) => id !== moveId);

    moveIds.splice(toIndex, 0, moveId);

    setKnownMoves(
      getKnownMoves().map((move) =>
        move.slot === null
          ? move
          : { ...move, slot: moveIds.indexOf(move.id) + 1 },
      ),
    );

    void save(() =>
      apiPost(`/box/${pokemon.id}/active-moves/order`, { moveIds }),
    );
  }

  return {
    knownMoves,
    slots,
    activeMoveIds: toMoveIds(slots),
    setActiveMove,
    reorderActiveMove,
  };
}
