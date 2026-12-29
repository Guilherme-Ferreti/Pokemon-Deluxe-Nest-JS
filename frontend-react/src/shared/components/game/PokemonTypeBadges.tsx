import type { ComponentProps } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { pokemonTypeLabels, type PokemonType } from '@/shared/lib/labels';
import { cn } from '@/shared/lib/utils';

type PokemonTypeBadgesProps = ComponentProps<'span'> & {
  types: PokemonType[];
  className?: string;
};

const colors: Record<PokemonType, string> = {
  fire: 'bg-orange-100 text-orange-700 border-orange-200',
  water: 'bg-blue-100 text-blue-700 border-blue-200',
  grass: 'bg-green-100 text-green-700 border-green-200',
  electric: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  psychic: 'bg-pink-100 text-pink-700 border-pink-200',
  ice: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  fighting: 'bg-red-100 text-red-700 border-red-200',
  poison: 'bg-purple-100 text-purple-700 border-purple-200',
  ground: 'bg-amber-100 text-amber-700 border-amber-200',
  flying: 'bg-sky-100 text-sky-700 border-sky-200',
  bug: 'bg-lime-100 text-lime-700 border-lime-200',
  rock: 'bg-stone-100 text-stone-700 border-stone-200',
  ghost: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  dragon: 'bg-violet-100 text-violet-700 border-violet-200',
  dark: 'bg-gray-200 text-gray-700 border-gray-300',
  steel: 'bg-slate-100 text-slate-600 border-slate-200',
  normal: 'bg-gray-100 text-gray-600 border-gray-200',
  fairy: 'bg-rose-100 text-rose-700 border-rose-200',
};

export function PokemonTypeBadges({
  types,
  className,
  ...props
}: PokemonTypeBadgesProps) {
  return (
    <span
      className={cn('flex flex-wrap gap-1', className)}
      {...props}
    >
      {types.map((type) => (
        <Badge
          className={cn(
            'dark:border-none dark:bg-muted dark:text-foreground',
            colors[type],
          )}
          key={type}
          variant="secondary"
        >
          {pokemonTypeLabels[type]}
        </Badge>
      ))}
    </span>
  );
}
