import type { FilterOption } from '@/shared/types/list';
import { AppCheckbox } from './AppCheckbox';

type AppCheckboxOptionsProps<T extends string> = {
  name: string;
  options: FilterOption<T>[];
  selected: T[];
  onSelectedChange: (selected: T[]) => void;
  isDisabled?: (value: T) => boolean;
};

/** A checkbox for each option, of which any number can be selected. */
export function AppCheckboxOptions<T extends string>({
  name,
  options,
  selected,
  onSelectedChange,
  isDisabled,
}: AppCheckboxOptionsProps<T>) {
  function toggle(value: T, isChecked: boolean) {
    onSelectedChange(
      isChecked
        ? [...selected, value]
        : selected.filter((other) => other !== value),
    );
  }

  return options.map(({ value, label }) => (
    <AppCheckbox
      key={value}
      name={name}
      label={label}
      value={value}
      disabled={isDisabled?.(value)}
      checked={selected.includes(value)}
      onCheckedChange={(isChecked) => toggle(value, isChecked)}
    />
  ));
}
