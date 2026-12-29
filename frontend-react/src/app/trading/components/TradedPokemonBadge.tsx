import { Badge } from '@/shared/components/ui/badge';
import type { TradedPokemon } from '../types/trade';

type TradedPokemonBadgeProps = {
  pokemon: TradedPokemon;
};

export function TradedPokemonBadge({ pokemon }: TradedPokemonBadgeProps) {
  return (
    <Badge
      className="tabular-nums"
      variant="secondary"
    >
      {pokemon.name} Lv {pokemon.level}{' '}
      {pokemon.boost > 0 && <>+{pokemon.boost}</>}
    </Badge>
  );
}
