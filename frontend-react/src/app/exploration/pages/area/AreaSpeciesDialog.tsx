import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogScrollContent,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { areaLabels, type Area } from '@/shared/lib/labels';
import { AreaSpeciesList } from './AreaSpeciesList';

type AreaSpeciesDialogProps = {
  area: Area;
};

export function AreaSpeciesDialog({ area }: AreaSpeciesDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          data-test="area-species-dialog__open-button"
        >
          Pokémon found here
        </Button>
      </DialogTrigger>
      <DialogScrollContent
        className="flex flex-col gap-4 max-sm:my-0 max-sm:min-h-dvh max-sm:max-w-none max-sm:rounded-none sm:max-w-3xl"
        data-test="area-species-dialog"
      >
        <DialogHeader>
          <DialogTitle>Pokémon found in the {areaLabels[area]}</DialogTitle>
          <DialogDescription>
            Any of them can appear when you explore.
          </DialogDescription>
        </DialogHeader>
        <AreaSpeciesList area={area} />
      </DialogScrollContent>
    </Dialog>
  );
}
