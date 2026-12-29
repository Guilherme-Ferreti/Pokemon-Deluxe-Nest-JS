import {
  IconArrowDown,
  IconArrowLeft,
  IconArrowRight,
  IconArrowUp,
  IconGripVertical,
} from '@tabler/icons-react';
import { useState, type DragEvent } from 'react';
import { Link } from 'react-router';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { routes } from '@/shared/lib/routes';
import { cn } from '@/shared/lib/utils';
import { PartyMemberLevel } from '../../components/PartyMemberLevel';
import type { PartyMember } from '../../types/party';

type PartySlotProps = {
  member: PartyMember;
  position: number;
  isLast: boolean;
  canMove: boolean;
  onMoveEarlier: () => void;
  onMoveLater: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDrop: () => void;
};

export function PartySlot({
  member,
  position,
  isLast,
  canMove,
  onMoveEarlier,
  onMoveLater,
  onDragStart,
  onDragEnd,
  onDrop,
}: PartySlotProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const [isDragged, setIsDragged] = useState(false);

  function startDragging(event: DragEvent<HTMLElement>) {
    event.dataTransfer.setData('text/plain', member.id);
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
        'relative flex flex-col items-center gap-2 rounded-lg border bg-card p-3 pt-8 text-center transition-colors duration-200 hover:border-primary/50 motion-reduce:transition-none',
        isDragOver && 'border-primary ring-1 ring-primary',
        isDragged && 'opacity-50',
      )}
      draggable={canMove}
      data-test={`party-${position}-slot`}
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
      <Badge
        className="absolute top-2 left-2 tabular-nums"
        variant="secondary"
        aria-label={`Position ${position}`}
      >
        {position}
      </Badge>
      {position === 1 ? (
        <Badge
          className="absolute top-2 right-2"
          data-test={`party-${position}-slot__leads-indicator`}
        >
          Leads
        </Badge>
      ) : (
        canMove && (
          <IconGripVertical
            className="absolute top-2.5 right-2 hidden size-4 cursor-grab text-muted-foreground @md/party:block"
            aria-hidden="true"
          />
        )
      )}
      <SpeciesPortrait
        className="size-12"
        draggable="false"
        url={member.portrait}
        name={member.name}
      />
      <Link
        className="text-sm font-medium text-foreground after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
        draggable="false"
        to={routes.boxPokemon(member.id)}
        data-test={`party-${position}-slot__link`}
      >
        <PokemonDisplayName
          name={member.name}
          gender={member.gender}
        />
      </Link>
      <PartyMemberLevel member={member} />
      <PokemonTypeBadges
        className="mt-auto justify-center"
        types={member.types}
      />
      <span className="relative z-10 mt-auto flex gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Move ${member.name} earlier`}
          data-test={`party-${position}-slot__move-earlier-button`}
          disabled={position === 1 || !canMove}
          onClick={() => onMoveEarlier()}
        >
          <IconArrowUp className="@md/party:hidden" />
          <IconArrowLeft className="hidden @md/party:block" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Move ${member.name} later`}
          data-test={`party-${position}-slot__move-later-button`}
          disabled={isLast || !canMove}
          onClick={() => onMoveLater()}
        >
          <IconArrowDown className="@md/party:hidden" />
          <IconArrowRight className="hidden @md/party:block" />
        </Button>
      </span>
    </li>
  );
}
