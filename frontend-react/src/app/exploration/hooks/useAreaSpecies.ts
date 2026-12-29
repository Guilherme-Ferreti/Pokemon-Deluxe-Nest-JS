import { useState } from 'react';
import { useApiData } from '@/shared/hooks/useApiData';
import type { Area, PokemonType } from '@/shared/lib/labels';
import { toPresentTypeOptions } from '@/shared/lib/type-options';
import type { AreaSpecies } from '../types/exploration';

export function useAreaSpecies(area: Area) {
  const { data, hasFailed, reload } = useApiData<AreaSpecies[]>(
    `/exploration/areas/${area}/species`,
  );

  const [search, setSearch] = useState('');
  const [type, setType] = useState<PokemonType | null>(null);

  const term = search.trim().toLowerCase();

  return {
    total: data?.length,
    hasFailed,
    reload,
    search,
    setSearch,
    type,
    setType,
    typeOptions: toPresentTypeOptions(
      data?.flatMap(({ types }) => types) ?? [],
    ),
    visible: data?.filter(
      ({ name, types }) =>
        name.toLowerCase().includes(term) &&
        (type === null || types.includes(type)),
    ),
  };
}
