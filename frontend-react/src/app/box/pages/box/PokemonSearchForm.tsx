import { IconSearch } from '@tabler/icons-react';
import { AppInput } from '@/shared/components/form/AppInput';
import { SpeciesFiltersDialog } from '@/shared/components/game/SpeciesFiltersDialog';
import { Card } from '@/shared/components/ui/card';
import { useSearchForm } from '@/shared/hooks/useSearchForm';
import { useBoxFilters } from '../../hooks/useBoxFilters';
import { pokemonTraitLabels } from '../../types/box-filters';
import { PokemonSortPopover } from './PokemonSortPopover';

export function PokemonSearchForm() {
  const filters = useBoxFilters();

  const form = useSearchForm(filters);

  const activeFiltersCount =
    filters.types.length + filters.traits.length + filters.generations.length;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
    >
      <Card className="flex-row gap-2 p-4">
        <AppInput
          value={form.values.search}
          onValueChange={(value) => form.setValue('search', value)}
          type="search"
          name="search"
          placeholder="Search by name..."
          icon={IconSearch}
        />
        <SpeciesFiltersDialog
          types={form.values.types}
          onTypesChange={(value) => form.setValue('types', value)}
          traits={form.values.traits}
          onTraitsChange={(value) => form.setValue('traits', value)}
          generations={form.values.generations}
          onGenerationsChange={(value) => form.setValue('generations', value)}
          activeFiltersCount={activeFiltersCount}
          traitLabels={pokemonTraitLabels}
          onApply={form.submit}
          onClose={form.discardChanges}
        />
        <PokemonSortPopover
          sort={form.values.sort}
          onSortChange={(value) => form.setValue('sort', value)}
          dir={form.values.dir}
          onDirChange={(value) => form.setValue('dir', value)}
          onApply={form.submit}
          onClose={form.discardChanges}
        />
      </Card>
    </form>
  );
}
