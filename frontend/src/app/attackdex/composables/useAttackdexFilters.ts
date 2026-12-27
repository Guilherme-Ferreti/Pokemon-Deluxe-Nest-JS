import { computed } from 'vue';
import { useRoute } from 'vue-router';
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

export function useAttackdexFilters() {
  const route = useRoute();

  return computed<AttackdexFilters>(() => {
    const { search, types, ailments, traits, sort, dir } = route.query;

    return {
      search: parseText(search).slice(0, MAX_SEARCH_LENGTH),
      types: parseOptions(types, pokemonTypeLabels),
      ailments: parseOptions(ailments, ailmentLabels),
      traits: parseOptions(traits, moveTraitLabels),
      sort: parseOption(sort, attackdexSortLabels, defaultAttackdexSort.sort),
      dir: parseOption(dir, sortDirectionLabels, defaultAttackdexSort.dir),
    };
  });
}
