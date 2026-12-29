import { IconArrowNarrowRight } from '@tabler/icons-react';
import { AppButton } from '@/shared/components/form/AppButton';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Button } from '@/shared/components/ui/button';
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import type {
  EvolutionOption,
  PokemonDetails,
} from '../../types/pokemon-details';

type PokemonEvolveConfirmationProps = {
  pokemon: PokemonDetails;
  option: EvolutionOption;
  loading: boolean;
  onBack: () => void;
  onEvolve: () => void;
};

export function PokemonEvolveConfirmation({
  pokemon,
  option,
  loading,
  onBack,
  onEvolve,
}: PokemonEvolveConfirmationProps) {
  return (
    <div
      className="flex flex-col gap-4"
      data-test="pokemon-evolve-confirmation"
    >
      <DialogHeader>
        <DialogTitle>
          Evolve {pokemon.name} into {option.name}?
        </DialogTitle>
        <DialogDescription>This can't be undone.</DialogDescription>
      </DialogHeader>
      <div className="flex items-center justify-center gap-4">
        <SpeciesPortrait
          className="size-11"
          url={pokemon.portrait}
          name={pokemon.name}
        />
        <IconArrowNarrowRight className="text-muted-foreground" />
        <SpeciesPortrait
          className="size-11"
          url={option.portrait}
          name={option.name}
        />
      </div>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          data-test="pokemon-evolve-confirmation__back-button"
          onClick={() => onBack()}
        >
          Back
        </Button>
        <AppButton
          type="button"
          data-test="pokemon-evolve-confirmation__evolve-button"
          loading={loading}
          onClick={() => onEvolve()}
        >
          Evolve
        </AppButton>
      </DialogFooter>
    </div>
  );
}
