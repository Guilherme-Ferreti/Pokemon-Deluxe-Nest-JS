import { IconSearch, IconX } from '@tabler/icons-react';
import { AppInput } from '@/shared/components/form/AppInput';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { useSearchForm } from '@/shared/hooks/useSearchForm';
import { pokemonTypeLabels } from '@/shared/lib/labels';
import { useMarketFilters } from '../../hooks/useMarketFilters';
import {
  minBoostLabels,
  minLevelLabels,
  shinyLabels,
  type MarketFilters,
} from '../../types/market-filters';
import { MarketFiltersDialog } from './MarketFiltersDialog';

type ActiveFilter = {
  key: string;
  label: string;
  without: Partial<MarketFilters>;
};

export function MarketSearchForm() {
  const filters = useMarketFilters();

  const form = useSearchForm(filters);

  function getActiveFilters(): ActiveFilter[] {
    const { types, isShiny, minBoost, minLevel } = filters;

    const active: ActiveFilter[] = types.map((type) => ({
      key: `type-${type}`,
      label: pokemonTypeLabels[type],
      without: { types: types.filter((other) => other !== type) },
    }));

    if (isShiny) {
      active.push({
        key: 'shiny',
        label: shinyLabels[isShiny],
        without: { isShiny: '' },
      });
    }

    if (minBoost) {
      active.push({
        key: 'min-boost',
        label: `Boost ${minBoostLabels[minBoost]}`,
        without: { minBoost: '' },
      });
    }

    if (minLevel) {
      active.push({
        key: 'min-level',
        label: minLevelLabels[minLevel] ?? '',
        without: { minLevel: '' },
      });
    }

    return active;
  }

  const activeFilters = getActiveFilters();

  return (
    <form
      data-test="market-search-form"
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
    >
      <Card className="gap-3 p-4">
        <div className="flex gap-2">
          <AppInput
            value={form.values.search}
            onValueChange={(value) => form.setValue('search', value)}
            type="search"
            name="search"
            placeholder="Search by species..."
            icon={IconSearch}
          />
          <MarketFiltersDialog
            types={form.values.types}
            onTypesChange={(value) => form.setValue('types', value)}
            isShiny={form.values.isShiny}
            onIsShinyChange={(value) => form.setValue('isShiny', value)}
            minBoost={form.values.minBoost}
            onMinBoostChange={(value) => form.setValue('minBoost', value)}
            minLevel={form.values.minLevel}
            onMinLevelChange={(value) => form.setValue('minLevel', value)}
            activeFiltersCount={activeFilters.length}
            onApply={form.submit}
            onClose={form.discardChanges}
          />
        </div>
        {activeFilters.length > 0 && (
          <ul
            className="flex flex-wrap gap-1.5"
            data-test="market-search-form__filter-list"
          >
            {activeFilters.map((filter) => (
              <li key={filter.key}>
                <Badge
                  className="gap-1 py-0.5 pr-0.5"
                  variant="secondary"
                >
                  {filter.label}{' '}
                  <Button
                    className="size-5"
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove filter ${filter.label}`}
                    data-test={`market-search-form__remove-${filter.key}-button`}
                    onClick={() => form.submit(filter.without)}
                  >
                    <IconX />
                  </Button>
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </form>
  );
}
