import { IconSearch } from '@tabler/icons-react';
import { AppInput } from '@/shared/components/form/AppInput';
import { useSearchForm } from '@/shared/hooks/useSearchForm';
import { usePlayersFilters } from '../../hooks/usePlayersFilters';

export function PlayerSearchForm() {
  const form = useSearchForm(usePlayersFilters());

  return (
    <form
      className="w-full sm:w-64"
      role="search"
      data-test="player-search-form"
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
    >
      <AppInput
        value={form.values.search}
        onValueChange={(value) => form.setValue('search', value)}
        type="search"
        name="search"
        placeholder="Search by name"
        aria-label="Search players by name"
        autoComplete="off"
        icon={IconSearch}
      />
    </form>
  );
}
