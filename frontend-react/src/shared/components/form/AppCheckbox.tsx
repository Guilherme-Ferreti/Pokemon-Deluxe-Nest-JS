import { useId, type KeyboardEvent } from 'react';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Field, FieldError, FieldLabel } from '@/shared/components/ui/field';
import { cn } from '@/shared/lib/utils';

type AppCheckboxProps = {
  label: string;
  name: string;
  id?: string;
  required?: boolean;
  errorMessage?: string;
  value?: string | number;
  disabled?: boolean;
  checked: boolean;
  onCheckedChange: (isChecked: boolean) => void;
  className?: string;
};

export function AppCheckbox({
  label,
  name,
  id,
  required,
  errorMessage,
  value = 1,
  disabled,
  checked,
  onCheckedChange,
  className,
}: AppCheckboxProps) {
  const generatedId = useId();

  const inputId = id ?? generatedId;

  function toggleOnEnter(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'Enter') return;

    event.preventDefault();
    event.currentTarget.click();
  }

  return (
    <Field
      className={cn('gap-2', className)}
      orientation="horizontal"
      data-invalid={!!errorMessage}
    >
      <Checkbox
        id={inputId}
        checked={checked}
        onCheckedChange={(isChecked) => onCheckedChange(isChecked === true)}
        name={name}
        value={value}
        required={required}
        aria-invalid={!!errorMessage}
        disabled={disabled}
        onKeyDown={toggleOnEnter}
      />
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      {errorMessage && <FieldError>{errorMessage}</FieldError>}
    </Field>
  );
}
