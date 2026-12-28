import { computed, reactive, ref } from 'vue';
import type { PokemonType } from '@/shared/lib/labels';
import { toPresentTypeOptions } from '@/shared/lib/type-options';
import type { KnownMove } from '../types/pokemon-details';

export type MoveSort = 'name' | 'power';

const byName = (a: KnownMove, b: KnownMove) => a.name.localeCompare(b.name);

const byPower = (a: KnownMove, b: KnownMove) =>
  (b.power ?? -1) - (a.power ?? -1) || byName(a, b);

export function useMoveFilters(moves: () => KnownMove[]) {
  const sort = ref<MoveSort>('name');
  const type = ref<PokemonType | null>(null);

  const typeOptions = computed(() =>
    toPresentTypeOptions(moves().map(({ type }) => type)),
  );

  const visibleMoves = computed(() =>
    moves()
      .filter((move) => type.value === null || move.type === type.value)
      .sort(sort.value === 'power' ? byPower : byName),
  );

  function reset() {
    sort.value = 'name';
    type.value = null;
  }

  return reactive({ sort, type, typeOptions, visibleMoves, reset });
}
