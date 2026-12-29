import { IconArrowsDownUp } from '@tabler/icons-react';
import { AppSelect } from '@/shared/components/form/AppSelect';
import { Button } from '@/shared/components/ui/button';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { sortDirectionLabels, toOptions } from '@/shared/lib/labels';
import {
  boxSortLabels,
  defaultBoxDir,
  defaultBoxSort,
  type BoxFilters,
} from '../../types/box-filters';

type PokemonSortPopoverProps = {
  sort: BoxFilters['sort'];
  onSortChange: (sort: BoxFilters['sort']) => void;
  dir: BoxFilters['dir'];
  onDirChange: (dir: BoxFilters['dir']) => void;
  onApply: () => void;
  onClose: () => void;
};

const sortOptions = toOptions(boxSortLabels);

const dirOptions = toOptions(sortDirectionLabels);

export function PokemonSortPopover({
  sort,
  onSortChange,
  dir,
  onDirChange,
  onApply,
  onClose,
}: PokemonSortPopoverProps) {
  function resetSort() {
    onSortChange(defaultBoxSort);
    onDirChange(defaultBoxDir);

    onApply();
  }

  return (
    <Popover onClose={() => onClose()}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Sort"
            >
              <IconArrowsDownUp />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>Sort</TooltipContent>
        <PopoverContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-lg leading-none font-semibold">Sort</h2>
            <p className="text-sm text-muted-foreground">
              Use these options to sort your results.
            </p>
          </div>
          <AppSelect
            value={sort}
            onValueChange={onSortChange}
            name="sort"
            label="Sort by"
            placeholder="Choose a value"
            options={sortOptions}
          />
          <AppSelect
            value={dir}
            onValueChange={onDirChange}
            name="dir"
            label="Direction"
            placeholder="Choose a value"
            options={dirOptions}
          />
          <div className="flex">
            <PopoverClose asChild>
              <Button
                type="button"
                variant="outline"
                onClick={resetSort}
              >
                Reset
              </Button>
            </PopoverClose>
            <PopoverClose asChild>
              <Button
                className="ml-auto"
                type="button"
                onClick={() => onApply()}
              >
                Apply
              </Button>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Tooltip>
    </Popover>
  );
}
