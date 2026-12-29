import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import {
  ailmentLabels,
  pokemonTypeLabels,
  sortDirectionLabels,
} from '@/shared/lib/labels';
import { parseOption, parseOptions, parseText } from '@/shared/lib/query';
import {
  attackdexSortLabels,
  defaultAttackdexSort,
  moveTraitLabels,
  type AttackdexFilters,
} from '../types/attackdex-filters';

const MAX_SEARCH_LENGTH = 50;

/** The same object until the URL changes. */
export function useAttackdexFilters() {
  const [searchParams] = useSearchParams();

  return useMemo<AttackdexFilters>(
    () => ({
      search: parseText(searchParams.get('search')).slice(0, MAX_SEARCH_LENGTH),
      types: parseOptions(searchParams.get('types'), pokemonTypeLabels),
      ailments: parseOptions(searchParams.get('ailments'), ailmentLabels),
      traits: parseOptions(searchParams.get('traits'), moveTraitLabels),
      sort: parseOption(
        searchParams.get('sort'),
        attackdexSortLabels,
        defaultAttackdexSort.sort,
      ),
      dir: parseOption(
        searchParams.get('dir'),
        sortDirectionLabels,
        defaultAttackdexSort.dir,
      ),
    }),
    [searchParams],
  );
}
