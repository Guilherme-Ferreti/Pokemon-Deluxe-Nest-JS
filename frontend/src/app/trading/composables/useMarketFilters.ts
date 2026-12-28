import { computed } from 'vue';
import { useRoute } from 'vue-router';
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

export function useMarketFilters() {
  const route = useRoute();

  return computed<MarketFilters>(() => {
    const { search, types, isShiny, minBoost, minLevel } = route.query;

    return {
      search: parseText(search).slice(0, MAX_SEARCH_LENGTH),
      types: parseOptions(types, pokemonTypeLabels).slice(0, MAX_TYPES),
      isShiny: parseOption<MarketFilters['isShiny']>(
        isShiny,
        { '': '', ...shinyLabels },
        '',
      ),
      minBoost: parseOption(minBoost, minBoostLabels, ''),
      minLevel: parseOption(minLevel, minLevelLabels, ''),
    };
  });
}
