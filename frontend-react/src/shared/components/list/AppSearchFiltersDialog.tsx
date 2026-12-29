import { IconFilter2 } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { AppIndicator } from '@/shared/components/content/AppIndicator';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

type AppSearchFiltersDialogProps = {
  activeFiltersCount: number;
  tooltipText: string;
  dialogTitle: string;
  dialogDescription: string;
  onClose: () => void;
  onApply: () => void;
  onReset: () => void;
  children?: ReactNode;
};

export function AppSearchFiltersDialog({
  activeFiltersCount,
  tooltipText,
  dialogTitle,
  dialogDescription,
  onClose,
  onApply,
  onReset,
  children,
}: AppSearchFiltersDialogProps) {
  return (
    <Dialog onClose={() => onClose()}>
      <Tooltip>
        <AppIndicator
          data-test="search-filters-dialog__active-filters-indicator"
          show={activeFiltersCount > 0}
          text={activeFiltersCount.toString()}
        >
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Filters"
                data-test="search-filters-dialog__open-filters-button"
              >
                <IconFilter2 />
              </Button>
            </DialogTrigger>
          </TooltipTrigger>
        </AppIndicator>
        <TooltipContent>{tooltipText}</TooltipContent>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>{dialogDescription}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-6">{children}</div>
          <DialogFooter>
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                data-test="search-filters-dialog__reset-filters-button"
                onClick={() => onReset()}
              >
                Reset
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                className="sm:ml-auto"
                type="button"
                variant="outline"
                data-test="search-filters-dialog__close-filters-button"
              >
                Cancel
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                type="button"
                data-test="search-filters-dialog__apply-filters-button"
                onClick={() => onApply()}
              >
                Apply
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Tooltip>
    </Dialog>
  );
}
