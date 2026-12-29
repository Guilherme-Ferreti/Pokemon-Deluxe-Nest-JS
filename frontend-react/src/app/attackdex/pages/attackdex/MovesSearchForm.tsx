import { IconSearch } from '@tabler/icons-react';
import { AppInput } from '@/shared/components/form/AppInput';
import { useSearchForm } from '@/shared/hooks/useSearchForm';
import { useAttackdexFilters } from '../../hooks/useAttackdexFilters';
import { MovesFiltersDialog } from './MovesFiltersDialog';

export function MovesSearchForm() {
  const filters = useAttackdexFilters();

  const form = useSearchForm(filters);

  const activeFiltersCount =
    filters.types.length + filters.traits.length + filters.ailments.length;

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
      <MovesFiltersDialog
        types={form.values.types}
        onTypesChange={(value) => form.setValue('types', value)}
        ailments={form.values.ailments}
        onAilmentsChange={(value) => form.setValue('ailments', value)}
        traits={form.values.traits}
        onTraitsChange={(value) => form.setValue('traits', value)}
        activeFiltersCount={activeFiltersCount}
        onApply={form.submit}
        onClose={form.discardChanges}
      />
    </form>
  );
}
