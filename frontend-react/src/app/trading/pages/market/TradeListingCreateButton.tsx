import { IconPlus } from '@tabler/icons-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { TradeListingDetailsDialog } from '../../components/TradeListingDetailsDialog';
import { TradeablePokemonPicker } from '../../components/TradeablePokemonPicker';
import { useTradingRules } from '../../hooks/useTradingRules';
import type { TradeablePokemon } from '../../types/trade';

type TradeListingCreateButtonProps = {
  onListed: () => void;
};

export function TradeListingCreateButton({
  onListed,
}: TradeListingCreateButtonProps) {
  const rules = useTradingRules();

  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const [pickedPokemon, setPickedPokemon] = useState<TradeablePokemon>();

  function openDetails(pokemon: TradeablePokemon) {
    setPickedPokemon(pokemon);
    setIsPickerOpen(false);
    setIsDetailsOpen(true);
  }

  function backToPicker() {
    setIsDetailsOpen(false);
    setIsPickerOpen(true);
  }

  return (
    <>
      <Button
        type="button"
        data-test="trade-listing-create-button"
        disabled={!rules.data}
        onClick={() => setIsPickerOpen(true)}
      >
        <IconPlus /> New listing
      </Button>
      <Dialog
        open={isPickerOpen}
        onOpenChange={setIsPickerOpen}
      >
        <DialogContent
          className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
          data-test="trade-listing-picker-dialog"
        >
          <DialogHeader>
            <DialogTitle>New listing · choose a Pokémon</DialogTitle>
            <DialogDescription>
              Step 1 of 2. Locked Pokémon and Pokémon already in a trade can't
              be listed.
            </DialogDescription>
          </DialogHeader>
          <TradeablePokemonPicker onSelect={openDetails} />
          <DialogFooter>
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
              >
                Cancel
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {pickedPokemon && rules.data ? (
        <TradeListingDetailsDialog
          open={isDetailsOpen}
          onOpenChange={setIsDetailsOpen}
          hasBackStep
          pokemon={pickedPokemon}
          rules={rules.data}
          onBack={backToPicker}
          onListed={() => onListed()}
        />
      ) : null}
    </>
  );
}
