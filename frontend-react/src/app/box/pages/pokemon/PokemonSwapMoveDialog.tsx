import { Dialog, DialogContent } from '@/shared/components/ui/dialog';
import type { KnownMove } from '../../types/pokemon-details';
import { PokemonSwapMovePicker } from './PokemonSwapMovePicker';

type PokemonSwapMoveDialogProps = {
  slotNumber: number;
  knownMoves: KnownMove[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (moveId: string) => void;
};

export function PokemonSwapMoveDialog({
  open,
  onOpenChange,
  ...props
}: PokemonSwapMoveDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent
        className="flex max-h-[85dvh] flex-col gap-4"
        data-test="pokemon-swap-move-dialog"
      >
        <PokemonSwapMovePicker {...props} />
      </DialogContent>
    </Dialog>
  );
}
