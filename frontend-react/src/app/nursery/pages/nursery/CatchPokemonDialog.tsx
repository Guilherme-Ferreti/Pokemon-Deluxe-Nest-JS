import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import type { IncubatorWith, OwnedPokeball } from '../../types/nursery';
import { CatchPokemonForm } from './CatchPokemonForm';

type CatchPokemonDialogProps = {
  incubator: IncubatorWith<'ready-to-catch'>;
  pokeballs: OwnedPokeball[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCaught: () => void;
};

export function CatchPokemonDialog({
  incubator,
  pokeballs,
  open,
  onOpenChange,
  onCaught,
}: CatchPokemonDialogProps) {
  function handleCaught() {
    onOpenChange(false);
    onCaught();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent data-test="catch-pokemon-dialog">
        <DialogHeader>
          <DialogTitle>
            Catch{' '}
            <PokemonDisplayName
              name={incubator.pokemon.name}
              gender={incubator.pokemon.gender}
            />
          </DialogTitle>
          <DialogDescription>
            Select the Poké Ball you want to throw at the hatched Pokémon (100%
            catch rate), then click Catch to catch it.
          </DialogDescription>
        </DialogHeader>
        <CatchPokemonForm
          incubator={incubator}
          pokeballs={pokeballs}
          onCaught={handleCaught}
        />
      </DialogContent>
    </Dialog>
  );
}
