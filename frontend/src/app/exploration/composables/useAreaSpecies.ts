import { computed, reactive, ref, toRef } from 'vue';
import { useApiData } from '@/shared/composables/useApiData';
import type { Area, PokemonType } from '@/shared/lib/labels';
import { toPresentTypeOptions } from '@/shared/lib/type-options';
import type { AreaSpecies } from '../types/exploration';

export function useAreaSpecies(area: Area) {
  const species = useApiData<AreaSpecies[]>(
    () => `/exploration/areas/${area}/species`,
  );

  const search = ref('');
  const type = ref<PokemonType | null>(null);

  const typeOptions = computed(() =>
    toPresentTypeOptions(species.data?.flatMap(({ types }) => types) ?? []),
  );

  const visible = computed(() => {
    const term = search.value.trim().toLowerCase();

    return species.data?.filter(
      ({ name, types }) =>
        name.toLowerCase().includes(term) &&
        (type.value === null || types.includes(type.value)),
    );
  });

  return reactive({
    total: computed(() => species.data?.length),
    hasFailed: toRef(species, 'hasFailed'),
    reload: species.reload,
    search,
    type,
    typeOptions,
    visible,
  });
}
