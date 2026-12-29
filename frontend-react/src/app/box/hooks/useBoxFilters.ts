import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import {
  generationLabels,
  pokemonTypeLabels,
  sortDirectionLabels,
} from '@/shared/lib/labels';
import { parseOption, parseOptions, parseText } from '@/shared/lib/query';
import {
  boxSortLabels,
  defaultBoxDir,
  defaultBoxSort,
  pokemonTraitLabels,
  type BoxFilters,
} from '../types/box-filters';

const MAX_SEARCH_LENGTH = 50;

const MAX_TYPES = 2;

/** The same object until the URL changes. */
export function useBoxFilters() {
  const [searchParams] = useSearchParams();

  return useMemo<BoxFilters>(
    () => ({
      search: parseText(searchParams.get('search')).slice(0, MAX_SEARCH_LENGTH),
      types: parseOptions(searchParams.get('types'), pokemonTypeLabels).slice(
        0,
        MAX_TYPES,
      ),
      traits: parseOptions(searchParams.get('traits'), pokemonTraitLabels),
      generations: parseOptions(
        searchParams.get('generations'),
        generationLabels,
      ),
      sort: parseOption(
        searchParams.get('sort'),
        boxSortLabels,
        defaultBoxSort,
      ),
      dir: parseOption(
        searchParams.get('dir'),
        sortDirectionLabels,
        defaultBoxDir,
      ),
    }),
    [searchParams],
  );
}
