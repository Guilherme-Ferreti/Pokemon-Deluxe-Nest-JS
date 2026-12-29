import { cn } from '@/shared/lib/utils';

type PokemonEggSpriteProps = {
  className?: string;
};

export function PokemonEggSprite({ className }: PokemonEggSpriteProps) {
  return (
    <img
      className={cn('size-16 shrink-0', className)}
      loading="lazy"
      src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/mystery-egg.png"
      alt="Pokémon egg"
    />
  );
}
