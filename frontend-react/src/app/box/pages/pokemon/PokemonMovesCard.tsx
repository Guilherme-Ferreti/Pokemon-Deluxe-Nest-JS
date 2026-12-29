import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { cn } from '@/shared/lib/utils';
import {
  useActiveMoves,
  type ActiveMoveSlot,
} from '../../hooks/useActiveMoves';
import { useMoveFilters } from '../../hooks/useMoveFilters';
import type { KnownMove, PokemonDetails } from '../../types/pokemon-details';
import { PokemonKnownMoveTile } from './PokemonKnownMoveTile';
import { PokemonMoveFilters } from './PokemonMoveFilters';
import { PokemonMoveSlot } from './PokemonMoveSlot';
import { PokemonSwapMoveDialog } from './PokemonSwapMoveDialog';
import { PokemonTeachTmDialog } from './PokemonTeachTmDialog';

type PokemonMovesCardProps = {
  pokemon: PokemonDetails;
};

export function PokemonMovesCard({ pokemon }: PokemonMovesCardProps) {
  const activeMoves = useActiveMoves(pokemon);

  const filters = useMoveFilters(activeMoves.knownMoves);

  const [isSwapDialogOpen, setIsSwapDialogOpen] = useState(false);

  const [slotToSwap, setSlotToSwap] = useState(1);

  const [draggedMove, setDraggedMove] = useState<KnownMove>();

  function openSwapDialog(slot: ActiveMoveSlot) {
    setSlotToSwap(slot.number);
    setIsSwapDialogOpen(true);
  }

  function pickMove(moveId: string) {
    setIsSwapDialogOpen(false);
    activeMoves.setActiveMove(moveId, slotToSwap);
  }

  function moveBy({ move }: ActiveMoveSlot, places: number) {
    if (!move) return;

    const index = activeMoves.activeMoveIds.indexOf(move.id);

    activeMoves.reorderActiveMove(move.id, index + places);
  }

  function dropOnSlot(slot: ActiveMoveSlot) {
    const dropped = draggedMove;

    setDraggedMove(undefined);

    if (!dropped || dropped.id === slot.move?.id) return;

    if (dropped.slot !== null && slot.move) {
      const index = activeMoves.activeMoveIds.indexOf(slot.move.id);

      activeMoves.reorderActiveMove(dropped.id, index);
    } else {
      activeMoves.setActiveMove(dropped.id, slot.number);
    }
  }

  return (
    <Card data-test="pokemon-moves-card">
      <CardHeader className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle>Active moves</CardTitle>
          {pokemon.isOnTradeHold ? (
            <CardDescription data-test="pokemon-moves-card__trade-hold-message">
              On trade hold: its moves can't change until the trade is over.
            </CardDescription>
          ) : (
            <CardDescription>
              The order is the order of the move buttons in battle.
            </CardDescription>
          )}
        </div>
        <PokemonTeachTmDialog pokemon={pokemon} />
      </CardHeader>
      <CardContent
        className={cn(
          'flex flex-col gap-4',
          pokemon.isOnTradeHold && 'opacity-60',
        )}
        inert={pokemon.isOnTradeHold}
      >
        <ol
          className="flex flex-col gap-1.5"
          data-test="pokemon-moves-card__slot-list"
        >
          {activeMoves.slots.map((slot) => (
            <PokemonMoveSlot
              key={slot.number}
              moveSlot={slot}
              isFirst={slot.move?.id === activeMoves.activeMoveIds[0]}
              isLast={slot.move?.id === activeMoves.activeMoveIds.at(-1)}
              onSwap={() => openSwapDialog(slot)}
              onMoveUp={() => moveBy(slot, -1)}
              onMoveDown={() => moveBy(slot, 1)}
              onDragStart={() => setDraggedMove(slot.move)}
              onDragEnd={() => setDraggedMove(undefined)}
              onDrop={() => dropOnSlot(slot)}
            />
          ))}
        </ol>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold">
            Known moves{' '}
            <span className="font-normal text-muted-foreground tabular-nums">
              · {activeMoves.knownMoves.length}
            </span>
          </h3>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Drag one onto a slot to use it
          </span>
        </div>
        {activeMoves.knownMoves.length > 0 && (
          <PokemonMoveFilters
            sort={filters.sort}
            onSortChange={filters.setSort}
            type={filters.type}
            onTypeChange={filters.setType}
            testIdBlock="pokemon-moves-card"
            typeOptions={filters.typeOptions}
          />
        )}
        <ul
          className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-1.5"
          data-test="pokemon-moves-card__known-move-list"
        >
          {filters.visibleMoves.map((move) => (
            <PokemonKnownMoveTile
              key={move.id}
              move={move}
              onDragStart={() => setDraggedMove(move)}
              onDragEnd={() => setDraggedMove(undefined)}
            />
          ))}
        </ul>
      </CardContent>
      <PokemonSwapMoveDialog
        open={isSwapDialogOpen}
        onOpenChange={setIsSwapDialogOpen}
        slotNumber={slotToSwap}
        knownMoves={activeMoves.knownMoves}
        onPick={pickMove}
      />
    </Card>
  );
}
