import { HpProgress } from '@/shared/components/game/HpProgress';
import { cn } from '@/shared/lib/utils';
import type { BattlePokemon } from '../../types/battle';

type PokemonHpProps = {
  pokemon: BattlePokemon;
  progressClass?: string;
  className?: string;
};

export function PokemonHp({
  pokemon,
  progressClass,
  className,
}: PokemonHpProps) {
  return (
    <span className={cn('flex items-center gap-1.5 text-xs', className)}>
      <span
        className="font-semibold text-muted-foreground"
        aria-hidden="true"
      >
        HP:
      </span>
      <HpProgress
        className={progressClass}
        percentage={Math.ceil((pokemon.currentHp / pokemon.maxHp) * 100)}
        label={`${pokemon.name} HP`}
      />
      <span className="whitespace-nowrap tabular-nums">
        {pokemon.currentHp} / {pokemon.maxHp}
      </span>
    </span>
  );
}
