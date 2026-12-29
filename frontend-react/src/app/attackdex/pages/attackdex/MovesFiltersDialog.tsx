import { AppCheckboxOptions } from '@/shared/components/form/AppCheckboxOptions';
import { AppCheckboxGroup } from '@/shared/components/form/AppCheckboxGroup';
import { AppSearchFiltersDialog } from '@/shared/components/list/AppSearchFiltersDialog';
import {
  ailmentLabels,
  pokemonTypeLabels,
  toOptions,
} from '@/shared/lib/labels';
import {
  moveTraitLabels,
  type AttackdexFilters,
} from '../../types/attackdex-filters';

type MovesFiltersDialogProps = {
  activeFiltersCount: number;
  types: AttackdexFilters['types'];
  onTypesChange: (types: AttackdexFilters['types']) => void;
  ailments: AttackdexFilters['ailments'];
  onAilmentsChange: (ailments: AttackdexFilters['ailments']) => void;
  traits: AttackdexFilters['traits'];
  onTraitsChange: (traits: AttackdexFilters['traits']) => void;
  onApply: () => void;
  onClose: () => void;
};

const typeOptions = toOptions(pokemonTypeLabels);

const ailmentOptions = toOptions(ailmentLabels);

const traitOptions = toOptions(moveTraitLabels);

export function MovesFiltersDialog({
  activeFiltersCount,
  types,
  onTypesChange,
  ailments,
  onAilmentsChange,
  traits,
  onTraitsChange,
  onApply,
  onClose,
}: MovesFiltersDialogProps) {
  function resetFilters() {
    onTypesChange([]);
    onAilmentsChange([]);
    onTraitsChange([]);

    onApply();
  }

  return (
    <AppSearchFiltersDialog
      tooltipText="Filters"
      dialogTitle="Filters"
      dialogDescription="Use these filters to narrow down your search."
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
        />
      </AppCheckboxGroup>
      <AppCheckboxGroup title="By ailment:">
        <AppCheckboxOptions
          name="ailments[]"
          options={ailmentOptions}
          selected={ailments}
          onSelectedChange={onAilmentsChange}
        />
      </AppCheckboxGroup>
      <AppCheckboxGroup title="By trait:">
        <AppCheckboxOptions
          name="traits[]"
          options={traitOptions}
          selected={traits}
          onSelectedChange={onTraitsChange}
        />
      </AppCheckboxGroup>
    </AppSearchFiltersDialog>
  );
}
