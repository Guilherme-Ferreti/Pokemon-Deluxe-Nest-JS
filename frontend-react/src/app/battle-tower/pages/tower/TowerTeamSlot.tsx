import {
  IconArrowDown,
  IconArrowUp,
  IconGripVertical,
} from '@tabler/icons-react';
import { useState, type DragEvent, type ReactNode } from 'react';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import type { PokemonGender } from '@/shared/lib/labels';
import { cn } from '@/shared/lib/utils';

type TowerTeamSlotProps = {
  pokemon: {
    name: string;
    gender: PokemonGender;
    portrait: string | null;
    level: number;
    boost?: number;
  };
  position: number;
  isLast: boolean;
  isLead: boolean;
  isFainted?: boolean;
  canMove: boolean;
  onMoveEarlier: () => void;
  onMoveLater: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDrop: () => void;
  children?: ReactNode;
};

export function TowerTeamSlot({
  pokemon,
  position,
  isLast,
  isLead,
  isFainted,
  canMove,
  onMoveEarlier,
  onMoveLater,
  onDragStart,
  onDragEnd,
  onDrop,
  children,
}: TowerTeamSlotProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const [isDragged, setIsDragged] = useState(false);

  function startDragging(event: DragEvent<HTMLElement>) {
    event.dataTransfer.setData('text/plain', pokemon.name);
    setIsDragged(true);
    onDragStart();
  }

  function stopDragging() {
    setIsDragged(false);
    onDragEnd();
  }

  function dropOnSlot() {
    setIsDragOver(false);
    onDrop();
  }

  return (
    <li
      className={cn(
        'flex min-h-16 items-center gap-2 rounded-lg border bg-card p-2 transition-colors duration-200 motion-reduce:transition-none',
        isLead && 'border-primary/60',
        isDragOver && 'border-primary ring-1 ring-primary',
        isDragged && 'opacity-50',
        isFainted && 'bg-muted/50',
      )}
      draggable={canMove}
      data-test={`tower-team-${position}-slot`}
      onDragStart={startDragging}
      onDragEnd={stopDragging}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        dropOnSlot();
      }}
    >
      {canMove && (
        <IconGripVertical
          className="hidden size-4 shrink-0 cursor-grab text-muted-foreground sm:block"
          aria-hidden="true"
        />
      )}
      <Badge
        className="shrink-0 tabular-nums"
        variant="secondary"
        aria-label={`Position ${position}`}
      >
        {position}
      </Badge>
      <SpeciesPortrait
        className={cn('size-10 shrink-0', isFainted && 'grayscale')}
        draggable="false"
        url={pokemon.portrait}
        name={pokemon.name}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <PokemonDisplayName
            className="text-sm font-semibold wrap-anywhere"
            name={pokemon.name}
            gender={pokemon.gender}
          />
          <span className="text-xs text-muted-foreground tabular-nums">
            Lv {pokemon.level} {pokemon.boost ? <>· +{pokemon.boost}</> : null}
          </span>
          {isLead && (
            <Badge data-test={`tower-team-${position}-slot__leads-indicator`}>
              Leads
            </Badge>
          )}
        </span>
        {children}
      </div>
      <span className="flex shrink-0 flex-col gap-1 sm:flex-row">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Move ${pokemon.name} earlier`}
          data-test={`tower-team-${position}-slot__move-earlier-button`}
          disabled={position === 1 || !canMove}
          onClick={() => onMoveEarlier()}
        >
          <IconArrowUp />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Move ${pokemon.name} later`}
          data-test={`tower-team-${position}-slot__move-later-button`}
          disabled={isLast || !canMove}
          onClick={() => onMoveLater()}
        >
          <IconArrowDown />
        </Button>
      </span>
    </li>
  );
}
