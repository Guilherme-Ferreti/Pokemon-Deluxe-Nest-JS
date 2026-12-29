import { AppCheckboxOptions } from '@/shared/components/form/AppCheckboxOptions';
import { AppCheckboxGroup } from '@/shared/components/form/AppCheckboxGroup';
import { AppSearchFiltersDialog } from '@/shared/components/list/AppSearchFiltersDialog';
import {
  generationLabels,
  pokemonTypeLabels,
  toOptions,
  type Generation,
  type PokemonType,
} from '@/shared/lib/labels';
import { isTraitExcludedBySelection } from '@/shared/lib/traits';

type SpeciesFiltersDialogProps<Trait extends string> = {
  activeFiltersCount: number;
  traitLabels: Record<Trait, string>;
  types: PokemonType[];
  onTypesChange: (types: PokemonType[]) => void;
  traits: Trait[];
  onTraitsChange: (traits: Trait[]) => void;
  generations: Generation[];
  onGenerationsChange: (generations: Generation[]) => void;
  onApply: () => void;
  onClose: () => void;
};

const typeOptions = toOptions(pokemonTypeLabels);

const generationOptions = toOptions<Generation>(generationLabels);

export function SpeciesFiltersDialog<Trait extends string>({
  activeFiltersCount,
  traitLabels,
  types,
  onTypesChange,
  traits,
  onTraitsChange,
  generations,
  onGenerationsChange,
  onApply,
  onClose,
}: SpeciesFiltersDialogProps<Trait>) {
  const traitOptions = toOptions(traitLabels);

  function resetFilters() {
    onTypesChange([]);
    onTraitsChange([]);
    onGenerationsChange([]);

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
          isDisabled={(type) => types.length >= 2 && !types.includes(type)}
        />
      </AppCheckboxGroup>
      <AppCheckboxGroup title="By trait:">
        <AppCheckboxOptions
          name="traits[]"
          options={traitOptions}
          selected={traits}
          onSelectedChange={onTraitsChange}
          isDisabled={(trait) => isTraitExcludedBySelection(trait, traits)}
        />
      </AppCheckboxGroup>
      <AppCheckboxGroup title="By generation:">
        <AppCheckboxOptions
          name="generations[]"
          options={generationOptions}
          selected={generations}
          onSelectedChange={onGenerationsChange}
        />
      </AppCheckboxGroup>
    </AppSearchFiltersDialog>
  );
}
