import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { pokemonTypeLabels } from '@/shared/lib/labels';
import { parseOption, parseOptions, parseText } from '@/shared/lib/query';
import {
  minBoostLabels,
  minLevelLabels,
  shinyLabels,
  type MarketFilters,
} from '../types/market-filters';

const MAX_SEARCH_LENGTH = 50;

const MAX_TYPES = 2;

/** The same object until the URL changes. */
export function useMarketFilters() {
  const [searchParams] = useSearchParams();

  return useMemo<MarketFilters>(
    () => ({
      search: parseText(searchParams.get('search')).slice(0, MAX_SEARCH_LENGTH),
      types: parseOptions(searchParams.get('types'), pokemonTypeLabels).slice(
        0,
        MAX_TYPES,
      ),
      isShiny: parseOption<MarketFilters['isShiny']>(
        searchParams.get('isShiny'),
        { '': '', ...shinyLabels },
        '',
      ),
      minBoost: parseOption(searchParams.get('minBoost'), minBoostLabels, ''),
      minLevel: parseOption(searchParams.get('minLevel'), minLevelLabels, ''),
    }),
    [searchParams],
  );
}
