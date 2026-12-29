import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { HoverCardContent } from '@/shared/components/ui/hover-card';
import type { BattlePokemon } from '../../types/battle';
import { PokemonDetails } from './PokemonDetails';

type PokemonDetailsHoverCardProps = {
  pokemon: BattlePokemon;
};

export function PokemonDetailsHoverCard({
  pokemon,
}: PokemonDetailsHoverCardProps) {
  return (
    <HoverCardContent
      className="flex w-70 flex-col gap-2.5 rounded-xl p-3.5"
      data-test="pokemon-details-hover-card"
      side="top"
      align="start"
      sideOffset={8}
    >
      <p className="flex items-start gap-1.5 text-sm">
        <PokemonDisplayName
          className="min-w-0 flex-1 leading-snug font-semibold wrap-anywhere"
          name={pokemon.name}
          gender={pokemon.gender}
        />
        <span className="text-xs leading-5 whitespace-nowrap text-muted-foreground tabular-nums">
          Lv {pokemon.level}
        </span>
      </p>
      <PokemonDetails pokemon={pokemon} />
    </HoverCardContent>
  );
}
