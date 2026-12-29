import { useId, type ComponentProps, type ReactNode } from 'react';
import { Label } from '@/shared/components/ui/label';
import {
  RadioGroupItem,
  useRadioGroup,
} from '@/shared/components/ui/radio-group';
import { cn } from '@/shared/lib/utils';

type AppChoiceCardProps = Omit<ComponentProps<'div'>, 'onSelect'> & {
  value: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  leading?: ReactNode;
  children?: ReactNode;
};

export function AppChoiceCard({
  value,
  disabled,
  invalid,
  className,
  leading,
  children,
  ...props
}: AppChoiceCardProps) {
  const id = useId();

  const radioGroup = useRadioGroup();

  const isChecked = radioGroup.value === value;

  const isDisabled = disabled || radioGroup.disabled;

  return (
    <div
      className={cn(
        'relative flex items-stretch rounded-lg border border-border bg-card transition-colors duration-200 motion-reduce:transition-none',
        'has-[[role=radio]:focus-visible]:ring-3 has-[[role=radio]:focus-visible]:ring-ring/50',
        'data-[state=unchecked]:not-data-disabled:hover:bg-muted',
        'data-[state=checked]:bg-muted data-[state=checked]:ring-1 data-[state=checked]:ring-primary dark:data-[state=checked]:bg-muted',
        'data-disabled:opacity-50',
        invalid && 'border-destructive',
        className,
      )}
      data-slot="choice-card"
      data-state={isChecked ? 'checked' : 'unchecked'}
      data-disabled={isDisabled ? '' : undefined}
      {...props}
    >
      {leading ? (
        <div className="flex shrink-0 items-center pl-2">{leading}</div>
      ) : null}
      <Label
        className={cn(
          'flex min-h-10 min-w-0 flex-1 cursor-pointer items-center gap-3 p-3 leading-snug font-normal',
          isDisabled && 'cursor-not-allowed',
          leading && 'pl-2',
        )}
        htmlFor={id}
      >
        <RadioGroupItem
          className="sr-only"
          id={id}
          value={value}
          disabled={disabled}
          aria-invalid={invalid || undefined}
        />
        {children}
      </Label>
    </div>
  );
}
