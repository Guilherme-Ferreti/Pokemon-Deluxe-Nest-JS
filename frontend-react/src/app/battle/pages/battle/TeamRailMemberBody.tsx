import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/lib/utils';
import type { BattleTeamMember } from '../../types/battle';
import { AilmentBadge } from './AilmentBadge';
import { PokemonHp } from './PokemonHp';

type TeamRailMemberBodyProps = {
  pokemon: BattleTeamMember;
  className?: string;
};

export function TeamRailMemberBody({
  pokemon,
  className,
}: TeamRailMemberBodyProps) {
  return (
    <span className={cn('flex min-w-0 flex-1 flex-col gap-0.5', className)}>
      <span className="flex items-start gap-1.5 text-sm">
        <span className="min-w-0 flex-1 leading-snug font-semibold wrap-anywhere">
          <PokemonDisplayName
            name={pokemon.name}
            gender={pokemon.gender}
          />
          {pokemon.ailment && !pokemon.isFainted ? (
            <span className="ml-1 inline-flex align-middle">
              <AilmentBadge ailment={pokemon.ailment} />
            </span>
          ) : null}
        </span>
        {!pokemon.isActive && (
          <span className="text-xs leading-5 whitespace-nowrap text-muted-foreground tabular-nums">
            Lv {pokemon.level}
          </span>
        )}
        {pokemon.isFainted && <Badge variant="secondary">Fainted</Badge>}
      </span>
      {!pokemon.isActive && (
        <PokemonHp
          className="text-muted-foreground"
          progressClass="h-1.5 min-w-10"
          pokemon={pokemon}
        />
      )}
    </span>
  );
}
