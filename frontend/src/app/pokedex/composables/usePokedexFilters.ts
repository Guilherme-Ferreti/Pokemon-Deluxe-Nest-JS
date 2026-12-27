import { computed } from 'vue';
import { useRoute } from 'vue-router';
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

export function usePokedexFilters() {
  const route = useRoute();

  return computed<PokedexFilters>(() => {
    const { search, types, traits, generations, sort, dir } = route.query;

    return {
      search: parseText(search).slice(0, MAX_SEARCH_LENGTH),
      types: parseOptions(types, pokemonTypeLabels).slice(0, MAX_TYPES),
      traits: parseOptions(traits, speciesTraitLabels),
      generations: parseOptions(generations, generationLabels),
      sort: parseOption(sort, pokedexSortLabels, defaultPokedexSort.sort),
      dir: parseOption(dir, sortDirectionLabels, defaultPokedexSort.dir),
    };
  });
}
