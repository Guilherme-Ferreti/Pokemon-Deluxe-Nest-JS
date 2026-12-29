import { Dialog, DialogContent } from '@/shared/components/ui/dialog';
import type { PartyMember } from '../types/party';
import { PartySwapPicker } from './PartySwapPicker';

type PartySwapDialogProps = {
  pokemonName: string;
  members: PartyMember[];
  loading: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwap: (leavingPokemon: PartyMember) => void;
};

export function PartySwapDialog({
  open,
  onOpenChange,
  ...props
}: PartySwapDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent
        className="flex max-h-[85dvh] flex-col"
        data-test="party-swap-dialog"
      >
        <PartySwapPicker {...props} />
      </DialogContent>
    </Dialog>
  );
}
