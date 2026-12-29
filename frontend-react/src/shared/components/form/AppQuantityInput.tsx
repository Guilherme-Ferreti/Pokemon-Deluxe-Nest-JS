import { IconMinus, IconPlus } from '@tabler/icons-react';
import { useState, type ComponentProps } from 'react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/shared/components/ui/input-group';
import { cn } from '@/shared/lib/utils';

type AppQuantityInputProps = ComponentProps<typeof InputGroup> & {
  label: string;
  min?: number;
  max: number;
  disabled?: boolean;
  value: number;
  onValueChange: (value: number) => void;
};

export function AppQuantityInput({
  label,
  min = 1,
  max,
  disabled,
  value,
  onValueChange,
  className,
  ...props
}: AppQuantityInputProps) {
  // What is typed can be empty or out of range until the input loses focus.
  const [typed, setTyped] = useState<string>();

  const toQuantity = (text: string) =>
    Math.min(max, Math.max(min, Math.floor(Number(text)) || min));

  const isTypedCurrent = typed !== undefined && toQuantity(typed) === value;

  function handleInput(text: string) {
    setTyped(text);
    onValueChange(toQuantity(text));
  }

  return (
    <InputGroup
      className={cn('w-32', className)}
      {...props}
    >
      <InputGroupAddon align="inline-start">
        <InputGroupButton
          type="button"
          size="icon-xs"
          aria-label="Fewer"
          data-test="quantity-input__fewer-button"
          disabled={disabled || value <= min}
          onClick={() => onValueChange(value - 1)}
        >
          <IconMinus />
        </InputGroupButton>
      </InputGroupAddon>
      <InputGroupInput
        className="[appearance:textfield] text-center [&::-webkit-inner-spin-button]:appearance-none"
        type="number"
        data-test="quantity-input__input"
        min={min}
        max={max}
        aria-label={label}
        disabled={disabled}
        value={isTypedCurrent ? typed : String(value)}
        onChange={(event) => handleInput(event.target.value)}
        onBlur={() => setTyped(undefined)}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          type="button"
          size="icon-xs"
          aria-label="More"
          data-test="quantity-input__more-button"
          disabled={disabled || value >= max}
          onClick={() => onValueChange(value + 1)}
        >
          <IconPlus />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
