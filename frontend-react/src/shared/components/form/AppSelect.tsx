import { useId } from 'react';
import { Field, FieldError, FieldLabel } from '@/shared/components/ui/field';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import type { FilterOption } from '@/shared/types/list';

type AppSelectProps<T extends string> = {
  name: string;
  id?: string;
  label?: string;
  placeholder: string;
  options: FilterOption<T>[];
  errorMessage?: string;
  value: T;
  onValueChange: (value: T) => void;
};

export function AppSelect<T extends string>({
  name,
  id,
  label,
  placeholder,
  options,
  errorMessage,
  value,
  onValueChange,
}: AppSelectProps<T>) {
  const generatedId = useId();

  const selectId = id ?? generatedId;

  return (
    <Field data-invalid={!!errorMessage}>
      {label ? <FieldLabel htmlFor={selectId}>{label}</FieldLabel> : null}
      <Select
        value={value}
        onValueChange={(newValue) => onValueChange(newValue as T)}
        name={name}
      >
        <SelectTrigger
          id={selectId}
          aria-invalid={!!errorMessage}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
    </Field>
  );
}
