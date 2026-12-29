import type { Icon } from '@tabler/icons-react';
import { useId, type ComponentProps } from 'react';
import { Field, FieldError, FieldLabel } from '@/shared/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';
import { Spinner } from '@/shared/components/ui/spinner';

type AppInputProps = Omit<ComponentProps<typeof Field>, 'onBlur'> &
  Pick<
    ComponentProps<'input'>,
    'autoComplete' | 'name' | 'placeholder' | 'required' | 'type'
  > & {
    label?: string;
    icon?: Icon;
    value: string;
    onValueChange: (value: string) => void;
    onBlur?: () => void;
    errorMessage?: string;
    loading?: boolean;
  };

export function AppInput({
  label,
  icon: Icon,
  type,
  name,
  id,
  required,
  placeholder,
  autoComplete,
  'aria-label': ariaLabel,
  errorMessage,
  loading,
  value,
  onValueChange,
  onBlur,
  className,
  ...props
}: AppInputProps) {
  const generatedId = useId();

  const inputId = id ?? generatedId;

  return (
    <Field
      className={className}
      data-invalid={!!errorMessage}
      {...props}
    >
      {label ? <FieldLabel htmlFor={inputId}>{label}</FieldLabel> : null}
      <InputGroup>
        <InputGroupInput
          id={inputId}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          type={type}
          name={name}
          placeholder={placeholder}
          required={required}
          aria-invalid={!!errorMessage}
          aria-label={ariaLabel}
          autoComplete={autoComplete}
          onBlur={onBlur}
        />
        {Icon ? (
          <InputGroupAddon>
            <Icon />
          </InputGroupAddon>
        ) : null}
        {loading && (
          <InputGroupAddon
            className="pointer-events-none absolute right-0 animate-in delay-300 fill-mode-backwards fade-in"
            align="inline-end"
          >
            <Spinner />
          </InputGroupAddon>
        )}
      </InputGroup>
      {errorMessage ? (
        <FieldError data-test="error-message">{errorMessage}</FieldError>
      ) : null}
    </Field>
  );
}
