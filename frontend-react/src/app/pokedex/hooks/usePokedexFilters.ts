import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import {
  generationLabels,
  pokemonTypeLabels,
  sortDirectionLabels,
  speciesTraitLabels,
} from '@/shared/lib/labels';
import { parseOption, parseOptions, parseText } from '@/shared/lib/query';
import {
  defaultPokedexSort,
  pokedexSortLabels,
  type PokedexFilters,
} from '../types/pokedex-filters';

const MAX_SEARCH_LENGTH = 50;

const MAX_TYPES = 2;

/** The same object until the URL changes. */
export function usePokedexFilters() {
  const [searchParams] = useSearchParams();

  return useMemo<PokedexFilters>(
    () => ({
      search: parseText(searchParams.get('search')).slice(0, MAX_SEARCH_LENGTH),
      types: parseOptions(searchParams.get('types'), pokemonTypeLabels).slice(
        0,
        MAX_TYPES,
      ),
      traits: parseOptions(searchParams.get('traits'), speciesTraitLabels),
      generations: parseOptions(
        searchParams.get('generations'),
        generationLabels,
      ),
      sort: parseOption(
        searchParams.get('sort'),
        pokedexSortLabels,
        defaultPokedexSort.sort,
      ),
      dir: parseOption(
        searchParams.get('dir'),
        sortDirectionLabels,
        defaultPokedexSort.dir,
      ),
    }),
    [searchParams],
  );
}
