import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { pokemonTypeLabels } from '@/shared/lib/labels';
import { formatPercentageChange } from '@/shared/lib/stats';
import { cn } from '@/shared/lib/utils';
import type { BattlePokemon } from '../../types/battle';

type PokemonDetailsProps = {
  pokemon: BattlePokemon;
  isLarge?: boolean;
};

export function PokemonDetails({ pokemon, isLarge }: PokemonDetailsProps) {
  const statBonuses = [
    { name: 'HP', multiplier: pokemon.statMultipliers.hp },
    { name: 'attack', multiplier: pokemon.statMultipliers.attack },
    {
      name: 'damage taken',
      multiplier: pokemon.statMultipliers.damageTaken,
    },
  ];

  return (
    <div className="flex flex-col gap-2.5">
      <PokemonTypeBadges types={pokemon.types} />
      <div className="flex flex-col gap-1">
        <p className={cn('font-semibold', isLarge ? 'text-sm' : 'text-xs')}>
          Stat bonuses
        </p>
        <ul
          className={cn(
            'ml-4 flex list-disc flex-col gap-0.5 text-muted-foreground',
            isLarge ? 'text-sm' : 'text-xs',
          )}
        >
          {statBonuses.map((stat) => (
            <li key={stat.name}>
              <strong className="font-semibold text-foreground">
                {formatPercentageChange(stat.multiplier)}
              </strong>{' '}
              {stat.name}
            </li>
          ))}
        </ul>
      </div>
      <ul className="grid grid-cols-2 gap-x-2.5 gap-y-1.5 border-t border-border pt-2.5">
        {pokemon.moves.map((move) => (
          <li
            className="flex min-w-0 flex-col"
            key={move.id}
          >
            <span
              className={cn('font-medium', isLarge ? 'text-sm' : 'text-xs')}
            >
              {move.name}
            </span>
            <span
              className={cn(
                'text-muted-foreground',
                isLarge ? 'text-xs' : 'text-xxs',
              )}
            >
              {pokemonTypeLabels[move.type]} · {move.power ?? 'Status'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
