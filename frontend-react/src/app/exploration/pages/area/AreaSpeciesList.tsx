import { IconPokeball, IconSearch } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppInput } from '@/shared/components/form/AppInput';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { AppFilterChipGroup } from '@/shared/components/list/AppFilterChipGroup';
import { Skeleton } from '@/shared/components/ui/skeleton';
import type { Area } from '@/shared/lib/labels';
import { useAreaSpecies } from '../../hooks/useAreaSpecies';

type AreaSpeciesListProps = {
  area: Area;
};

export function AreaSpeciesList({ area }: AreaSpeciesListProps) {
  const species = useAreaSpecies(area);

  return species.hasFailed ? (
    <AppErrorState
      title="We couldn't load the Pokémon"
      data-test="area-species-list__error-state"
      icon={IconPokeball}
      onRetry={species.reload}
    />
  ) : !species.visible ? (
    <AppSkeletonGroup
      className="grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-3"
      label="Loading the Pokémon"
    >
      {Array.from({ length: 24 }, (_, index) => (
        <Skeleton
          className="h-18"
          key={index}
        />
      ))}
    </AppSkeletonGroup>
  ) : (
    <>
      <AppInput
        value={species.search}
        onValueChange={species.setSearch}
        type="search"
        name="species-search"
        placeholder="Search by name"
        icon={IconSearch}
      />
      <AppFilterChipGroup
        value={species.type}
        onValueChange={species.setType}
        label="Filter by type"
        allLabel="All types"
        testIdPrefix="area-species-list__type"
        options={species.typeOptions}
      />
      <p
        className="text-sm text-muted-foreground tabular-nums"
        role="status"
        data-test="area-species-list__count"
      >
        {species.visible.length} of {species.total} species
      </p>
      {species.visible.length > 0 ? (
        <ul
          className="grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-3"
          data-test="area-species-list"
        >
          {species.visible.map((one) => (
            <li
              className="flex flex-col items-center gap-1.5 text-center"
              key={one.slug}
            >
              <SpeciesPortrait
                className="size-12"
                url={one.portrait}
                name={one.name}
              />
              <span className="text-xs font-medium">{one.name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <AppEmptyState
          title="No Pokémon match your search"
          description="Try another name or pick All types."
          data-test="area-species-list__no-match-empty-state"
          icon={IconSearch}
        />
      )}
    </>
  );
}
