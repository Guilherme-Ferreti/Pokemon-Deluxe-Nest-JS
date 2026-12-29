import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import type { KnownMove } from '../../types/pokemon-details';

type PokemonMoveMetaProps = {
  move: KnownMove;
};

export function PokemonMoveMeta({ move }: PokemonMoveMetaProps) {
  return (
    <span className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
      <PokemonTypeBadges types={[move.type]} />
      <span className="tabular-nums">
        {move.power === null ? 'Status' : `Power ${move.power}`}
      </span>
      {move.hasStab && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className="cursor-help underline decoration-dotted underline-offset-2"
              tabIndex={0}
            >
              STAB
            </span>
          </TooltipTrigger>
          <TooltipContent>Same type as the Pokémon: x1.5 damage</TooltipContent>
        </Tooltip>
      )}
    </span>
  );
}
