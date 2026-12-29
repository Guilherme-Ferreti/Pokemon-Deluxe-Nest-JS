import { IconConfetti } from '@tabler/icons-react';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { SpeciesSprite } from '@/shared/components/game/SpeciesSprite';
import { Button } from '@/shared/components/ui/button';
import type { HatchedPokemon } from '../../types/nursery';
import { IncubatorCard } from './IncubatorCard';

type IncubatorReadyToCatchCardProps = {
  index: number;
  pokemon: HatchedPokemon;
  onCatchPokemon: () => void;
};

export function IncubatorReadyToCatchCard({
  index,
  pokemon,
  onCatchPokemon,
}: IncubatorReadyToCatchCardProps) {
  return (
    <IncubatorCard
      data-test={`incubator-${index}-card--ready-to-catch`}
      index={index}
      badge={{ icon: IconConfetti, text: 'Ready to catch' }}
      picture={
        <SpeciesSprite
          className="mx-auto"
          url={pokemon.frontSprite}
          name={pokemon.name}
        />
      }
      footer={
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-test={`incubator-${index}-card--ready-to-catch__catch-button`}
          onClick={() => onCatchPokemon()}
        >
          Catch
        </Button>
      }
    >
      <PokemonDisplayName
        name={pokemon.name}
        gender={pokemon.gender}
      />{' '}
      has hatched!
    </IncubatorCard>
  );
}
