import { Badge } from '@/shared/components/ui/badge';
import type { FilterOption } from '@/shared/types/list';

type AppFilterChipGroupProps<T extends string> = {
  options: FilterOption<T>[];
  label: string;
  allLabel?: string;
  visibleLabel?: string;
  testIdPrefix?: string;
  value: T | null;
  onValueChange: (value: T | null) => void;
};

export function AppFilterChipGroup<T extends string>({
  options,
  label,
  allLabel,
  visibleLabel,
  testIdPrefix,
  value,
  onValueChange,
}: AppFilterChipGroupProps<T>) {
  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      role="group"
      aria-label={label}
    >
      {visibleLabel ? (
        <span className="text-xs text-muted-foreground">{visibleLabel}</span>
      ) : null}
      {allLabel ? (
        <Badge
          className="cursor-pointer px-2.5 py-1"
          asChild
          variant={value === null ? 'default' : 'outline'}
        >
          <button
            type="button"
            aria-pressed={value === null}
            data-test={testIdPrefix && `${testIdPrefix}-all-button`}
            onClick={() => onValueChange(null)}
          >
            {allLabel}
          </button>
        </Badge>
      ) : null}
      {options.map((option) => (
        <Badge
          className="cursor-pointer px-2.5 py-1"
          key={option.value}
          asChild
          variant={value === option.value ? 'default' : 'outline'}
        >
          <button
            type="button"
            aria-pressed={value === option.value}
            data-test={testIdPrefix && `${testIdPrefix}-${option.value}-button`}
            onClick={() => onValueChange(option.value)}
          >
            {option.label}
          </button>
        </Badge>
      ))}
    </div>
  );
}
