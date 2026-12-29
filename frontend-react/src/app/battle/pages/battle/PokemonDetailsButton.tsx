import { useState } from 'react';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { HoverCard, HoverCardTrigger } from '@/shared/components/ui/hover-card';
import { cn } from '@/shared/lib/utils';
import { useBattleLayout } from '../../hooks/useBattleLayout';
import type { BattlePokemon } from '../../types/battle';
import { PokemonDetailsHoverCard } from './PokemonDetailsHoverCard';
import { PokemonDetailsSheet } from './PokemonDetailsSheet';

type PokemonDetailsButtonProps = {
  pokemon: BattlePokemon;
};

export function PokemonDetailsButton({ pokemon }: PokemonDetailsButtonProps) {
  const { isPhone } = useBattleLayout();

  const [wasPhone, setWasPhone] = useState(isPhone);

  const [isHoverCardOpen, setIsHoverCardOpen] = useState(false);

  const [isSheetOpen, setIsSheetOpen] = useState(false);

  if (isPhone !== wasPhone) {
    setWasPhone(isPhone);
    setIsHoverCardOpen(false);
    setIsSheetOpen(false);
  }

  function openDetails(): void {
    if (isPhone) {
      setIsSheetOpen(true);
    } else {
      setIsHoverCardOpen(true);
    }
  }

  return (
    <div className="flex shrink-0">
      <HoverCard
        open={isHoverCardOpen}
        openDelay={200}
        closeDelay={150}
        onOpenChange={(open) => setIsHoverCardOpen(open && !isPhone)}
      >
        <HoverCardTrigger asChild>
          <button
            className="flex size-10 cursor-pointer items-center justify-center rounded-lg transition-shadow duration-150 outline-none hover:ring-2 hover:ring-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:ring-2 data-[state=open]:ring-muted-foreground motion-reduce:transition-none"
            type="button"
            aria-haspopup={isPhone ? 'dialog' : undefined}
            aria-expanded={isPhone ? isSheetOpen : isHoverCardOpen}
            data-test="pokemon-details-button"
            aria-label={`${pokemon.name}'s types, boost and moves`}
            onClick={openDetails}
          >
            <SpeciesPortrait
              className={cn(
                'size-9',
                pokemon.isFainted &&
                  'opacity-50 grayscale in-data-disabled:opacity-100',
              )}
              url={pokemon.portrait}
              name={pokemon.name}
            />
          </button>
        </HoverCardTrigger>
        <PokemonDetailsHoverCard pokemon={pokemon} />
      </HoverCard>
      <PokemonDetailsSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        pokemon={pokemon}
      />
    </div>
  );
}
