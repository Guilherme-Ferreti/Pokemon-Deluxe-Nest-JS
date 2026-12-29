import { useCallback, useState } from 'react';
import type { PokemonType } from '@/shared/lib/labels';
import { toPresentTypeOptions } from '@/shared/lib/type-options';
import type { KnownMove } from '../types/pokemon-details';

export type MoveSort = 'name' | 'power';

const byName = (a: KnownMove, b: KnownMove) => a.name.localeCompare(b.name);

const byPower = (a: KnownMove, b: KnownMove) =>
  (b.power ?? -1) - (a.power ?? -1) || byName(a, b);

export function useMoveFilters(moves: KnownMove[]) {
  const [sort, setSort] = useState<MoveSort>('name');
  const [type, setType] = useState<PokemonType | null>(null);

  const reset = useCallback(() => {
    setSort('name');
    setType(null);
  }, []);

  return {
    sort,
    setSort,
    type,
    setType,
    typeOptions: toPresentTypeOptions(moves.map((move) => move.type)),
    visibleMoves: moves
      .filter((move) => type === null || move.type === type)
      .sort(sort === 'power' ? byPower : byName),
    reset,
  };
}
