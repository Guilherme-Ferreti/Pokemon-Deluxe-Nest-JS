import { IconSearch } from '@tabler/icons-react';
import { AppInput } from '@/shared/components/form/AppInput';
import { SpeciesFiltersDialog } from '@/shared/components/game/SpeciesFiltersDialog';
import { useSearchForm } from '@/shared/hooks/useSearchForm';
import { speciesTraitLabels } from '@/shared/lib/labels';
import { usePokedexFilters } from '../../hooks/usePokedexFilters';

export function SpeciesSearchForm() {
  const filters = usePokedexFilters();

  const form = useSearchForm(filters);

  const activeFiltersCount =
    filters.types.length + filters.traits.length + filters.generations.length;

  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
    >
      <AppInput
        className="ml-auto @xl/section:max-w-1/3"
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
        traitLabels={speciesTraitLabels}
        onApply={form.submit}
        onClose={form.discardChanges}
      />
    </form>
  );
}
