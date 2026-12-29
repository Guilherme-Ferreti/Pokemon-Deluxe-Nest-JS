import {
  IconChevronDown,
  IconChevronUp,
  IconGripVertical,
} from '@tabler/icons-react';
import { useState } from 'react';
import { MoveNameLabel } from '@/shared/components/game/MoveNameLabel';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import type { ActiveMoveSlot } from '../../hooks/useActiveMoves';
import { PokemonMoveMeta } from './PokemonMoveMeta';

type PokemonMoveSlotProps = {
  moveSlot: ActiveMoveSlot;
  isFirst: boolean;
  isLast: boolean;
  onSwap: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDrop: () => void;
};

export function PokemonMoveSlot({
  moveSlot,
  isFirst,
  isLast,
  onSwap,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragEnd,
  onDrop,
}: PokemonMoveSlotProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  function dropOnSlot() {
    setIsDragOver(false);
    onDrop();
  }

  return (
    <li
      className={cn(
        'flex items-center gap-2 rounded-lg border p-2 transition-colors',
        moveSlot.move ? 'bg-card' : 'border-dashed',
        isDragOver && 'border-primary ring-1 ring-primary',
      )}
      draggable={!!moveSlot.move}
      data-test={`pokemon-move-${moveSlot.number}-slot`}
      onDragStart={() => onDragStart()}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        dropOnSlot();
      }}
      onDragEnd={() => onDragEnd()}
    >
      {moveSlot.move ? (
        <IconGripVertical
          className="hidden size-4 shrink-0 cursor-grab text-muted-foreground sm:block"
          aria-hidden="true"
        />
      ) : null}
      <span className="w-4 shrink-0 text-center text-sm font-semibold text-muted-foreground tabular-nums">
        {moveSlot.number}
      </span>
      {moveSlot.move ? (
        <>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <MoveNameLabel
              className="truncate text-sm font-medium"
              name={moveSlot.move.name}
              isZMove={moveSlot.move.isZMove}
              isDynamaxMove={moveSlot.move.isDynamaxMove}
            />
            <PokemonMoveMeta move={moveSlot.move} />
          </span>
          <span className="flex shrink-0 items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Move ${moveSlot.move.name} up`}
              data-test={`pokemon-move-${moveSlot.number}-slot__up-button`}
              disabled={isFirst}
              onClick={() => onMoveUp()}
            >
              <IconChevronUp />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Move ${moveSlot.move.name} down`}
              data-test={`pokemon-move-${moveSlot.number}-slot__down-button`}
              disabled={isLast}
              onClick={() => onMoveDown()}
            >
              <IconChevronDown />
            </Button>
          </span>
        </>
      ) : (
        <span className="flex-1 text-sm text-muted-foreground">Empty slot</span>
      )}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        data-test={`pokemon-move-${moveSlot.number}-slot__swap-button`}
        onClick={() => onSwap()}
      >
        {moveSlot.move ? 'Swap' : 'Choose'}
      </Button>
    </li>
  );
}
