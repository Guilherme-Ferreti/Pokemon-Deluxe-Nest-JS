import type { ComponentProps } from 'react';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import type { BattlePokemon } from '../../types/battle';
import { AilmentBadge } from './AilmentBadge';
import { PokemonHp } from './PokemonHp';

type BattlefieldCombatantCardProps = ComponentProps<'div'> & {
  pokemon: BattlePokemon;
};

export function BattlefieldCombatantCard({
  pokemon,
  ...props
}: BattlefieldCombatantCardProps) {
  return (
    <div
      className="flex w-full min-w-0 flex-1 flex-col gap-1.5 rounded-lg border border-border bg-card/95 px-3 py-2.5 @sm/battlefield:max-w-60 @sm/battlefield:flex-none"
      {...props}
    >
      <div className="flex items-start gap-1.5">
        <PokemonDisplayName
          className="text-sm font-semibold"
          name={pokemon.name}
          gender={pokemon.gender}
        />
        {pokemon.ailment ? <AilmentBadge ailment={pokemon.ailment} /> : null}
        <span className="ml-auto text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums">
          Lv {pokemon.level}
        </span>
      </div>
      <PokemonHp
        className="font-semibold"
        progressClass="h-2"
        pokemon={pokemon}
      />
    </div>
  );
}
