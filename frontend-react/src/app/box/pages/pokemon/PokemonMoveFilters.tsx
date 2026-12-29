import { AppFilterChipGroup } from '@/shared/components/list/AppFilterChipGroup';
import type { PokemonType } from '@/shared/lib/labels';
import type { FilterOption } from '@/shared/types/list';
import type { MoveSort } from '../../hooks/useMoveFilters';

type PokemonMoveFiltersProps = {
  typeOptions: FilterOption<PokemonType>[];
  testIdBlock: string;
  sort: MoveSort;
  onSortChange: (sort: MoveSort) => void;
  type: PokemonType | null;
  onTypeChange: (type: PokemonType | null) => void;
};

const sortOptions: FilterOption<MoveSort>[] = [
  { value: 'name', label: 'Name' },
  { value: 'power', label: 'Power' },
];

export function PokemonMoveFilters({
  typeOptions,
  testIdBlock,
  sort,
  onSortChange,
  type,
  onTypeChange,
}: PokemonMoveFiltersProps) {
  return (
    <div className="flex flex-col gap-2">
      <AppFilterChipGroup
        value={sort}
        onValueChange={(newSort) => newSort && onSortChange(newSort)}
        label="Sort by"
        visibleLabel="Sort by"
        options={sortOptions}
        testIdPrefix={`${testIdBlock}__sort`}
      />
      <AppFilterChipGroup
        value={type}
        onValueChange={onTypeChange}
        label="Filter by type"
        visibleLabel="Filter by"
        allLabel="All types"
        options={typeOptions}
        testIdPrefix={`${testIdBlock}__type`}
      />
    </div>
  );
}
