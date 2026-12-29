import { AppCheckbox } from '@/shared/components/form/AppCheckbox';
import { AppCheckboxOptions } from '@/shared/components/form/AppCheckboxOptions';
import { AppCheckboxGroup } from '@/shared/components/form/AppCheckboxGroup';
import { AppSelect } from '@/shared/components/form/AppSelect';
import { AppSearchFiltersDialog } from '@/shared/components/list/AppSearchFiltersDialog';
import { pokemonTypeLabels, toOptions } from '@/shared/lib/labels';
import {
  minBoostLabels,
  minLevelLabels,
  type MarketFilters,
} from '../../types/market-filters';

type MarketFiltersDialogProps = {
  activeFiltersCount: number;
  types: MarketFilters['types'];
  onTypesChange: (types: MarketFilters['types']) => void;
  isShiny: MarketFilters['isShiny'];
  onIsShinyChange: (isShiny: MarketFilters['isShiny']) => void;
  minBoost: string;
  onMinBoostChange: (minBoost: string) => void;
  minLevel: string;
  onMinLevelChange: (minLevel: string) => void;
  onApply: () => void;
  onClose: () => void;
};

const ANY = { label: 'Any', value: 'any' };

const typeOptions = toOptions(pokemonTypeLabels);

const boostOptions = [ANY, ...toOptions(minBoostLabels)];

const levelOptions = [ANY, ...toOptions(minLevelLabels)];

// A select can't have an empty value.
const toChoice = (threshold: string) => threshold || ANY.value;

const toThreshold = (choice: string) => (choice === ANY.value ? '' : choice);

export function MarketFiltersDialog({
  activeFiltersCount,
  types,
  onTypesChange,
  isShiny,
  onIsShinyChange,
  minBoost,
  onMinBoostChange,
  minLevel,
  onMinLevelChange,
  onApply,
  onClose,
}: MarketFiltersDialogProps) {
  function resetFilters() {
    onTypesChange([]);
    onIsShinyChange('');
    onMinBoostChange('');
    onMinLevelChange('');

    onApply();
  }

  return (
    <AppSearchFiltersDialog
      tooltipText="Filters"
      dialogTitle="Filters"
      dialogDescription="Narrow the market down to the Pokémon you want."
      activeFiltersCount={activeFiltersCount}
      onReset={resetFilters}
      onClose={() => onClose()}
      onApply={() => onApply()}
    >
      <AppCheckboxGroup title="By type:">
        <AppCheckboxOptions
          name="types[]"
          options={typeOptions}
          selected={types}
          onSelectedChange={onTypesChange}
          isDisabled={(type) => types.length >= 2 && !types.includes(type)}
        />
      </AppCheckboxGroup>
      <AppCheckboxGroup title="Shine:">
        <AppCheckbox
          checked={isShiny === '1'}
          onCheckedChange={(isChecked) => onIsShinyChange(isChecked ? '1' : '')}
          name="isShiny"
          label="Shiny only"
        />
      </AppCheckboxGroup>
      <div className="grid gap-4 sm:grid-cols-2">
        <AppSelect
          value={toChoice(minBoost)}
          onValueChange={(choice) => onMinBoostChange(toThreshold(choice))}
          name="minBoost"
          label="Minimum boost"
          placeholder="Any"
          options={boostOptions}
        />
        <AppSelect
          value={toChoice(minLevel)}
          onValueChange={(choice) => onMinLevelChange(toThreshold(choice))}
          name="minLevel"
          label="Minimum level"
          placeholder="Any"
          options={levelOptions}
        />
      </div>
    </AppSearchFiltersDialog>
  );
}
