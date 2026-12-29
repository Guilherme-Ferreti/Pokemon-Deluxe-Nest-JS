import { MoveNameLabel } from '@/shared/components/game/MoveNameLabel';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import type { TradedMove } from '../types/trade';

type TradedMoveChipProps = {
  move: TradedMove;
};

export function TradedMoveChip({ move }: TradedMoveChipProps) {
  return (
    <li className="flex items-center gap-1.5 rounded-md border bg-card py-1 pr-2 pl-1 text-sm">
      <PokemonTypeBadges types={[move.type]} />
      <MoveNameLabel
        className="truncate"
        name={move.name}
        isZMove={move.isZMove}
        isDynamaxMove={move.isDynamaxMove}
      />
      {move.power !== null && (
        <span className="text-xs text-muted-foreground tabular-nums">
          {move.power}
        </span>
      )}
    </li>
  );
}
