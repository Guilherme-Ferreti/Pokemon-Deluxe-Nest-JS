import { computed } from 'vue';
import { useRoute } from 'vue-router';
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

export function useBoxFilters() {
  const route = useRoute();

  return computed<BoxFilters>(() => {
    const { search, types, traits, generations, sort, dir } = route.query;

    return {
      search: parseText(search).slice(0, MAX_SEARCH_LENGTH),
      types: parseOptions(types, pokemonTypeLabels).slice(0, MAX_TYPES),
      traits: parseOptions(traits, pokemonTraitLabels),
      generations: parseOptions(generations, generationLabels),
      sort: parseOption(sort, boxSortLabels, defaultBoxSort),
      dir: parseOption(dir, sortDirectionLabels, defaultBoxDir),
    };
  });
}
