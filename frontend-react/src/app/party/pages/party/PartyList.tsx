import { IconPlus, IconPokeball } from '@tabler/icons-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { BattleInProgressNotice } from '@/shared/components/game/BattleInProgressNotice';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { routes } from '@/shared/lib/routes';
import { useParty } from '../../hooks/useParty';
import { PartySlot } from './PartySlot';

export function PartyList() {
  const party = useParty();

  const [draggedIndex, setDraggedIndex] = useState<number>();

  function dropOn(index: number) {
    if (draggedIndex === undefined) return;

    void party.moveMember(draggedIndex, index);

    setDraggedIndex(undefined);
  }

  if (party.hasFailed) {
    return (
      <AppErrorState
        title="We couldn't load your party"
        data-test="party-list__error-state"
        icon={IconPokeball}
        onRetry={party.reload}
      />
    );
  }

  if (!party.data) {
    return (
      <AppSkeletonGroup label="Loading your party">
        <Skeleton className="h-80 rounded-xl" />
      </AppSkeletonGroup>
    );
  }

  const { members, maxSize, isBattleOngoing } = party.data;

  return (
    <div className="flex flex-col gap-4">
      {isBattleOngoing && (
        <BattleInProgressNotice description="Your party can't change until it ends." />
      )}
      <Card
        className="@container/party gap-3"
        data-test="party-list"
      >
        <CardHeader className="flex items-center justify-between gap-2">
          <CardTitle>Party</CardTitle>
          <span
            className="text-xs text-muted-foreground tabular-nums"
            data-test="party-list__count-indicator"
          >
            {members.length} / {maxSize}
          </span>
        </CardHeader>
        <CardContent>
          <ol
            className="grid grid-cols-1 gap-3 @md/party:grid-cols-3 @4xl/party:grid-cols-6"
            aria-label="Party in sending-out order"
          >
            {members.map((member, index) => (
              <PartySlot
                key={member.id}
                member={member}
                position={index + 1}
                isLast={index === members.length - 1}
                canMove={!isBattleOngoing}
                onMoveEarlier={() => party.moveMember(index, index - 1)}
                onMoveLater={() => party.moveMember(index, index + 1)}
                onDragStart={() => setDraggedIndex(index)}
                onDragEnd={() => setDraggedIndex(undefined)}
                onDrop={() => dropOn(index)}
              />
            ))}
            {Array.from(
              { length: maxSize - members.length },
              (_, index) => index + 1,
            ).map((emptySlot) => (
              <li key={`empty-${emptySlot}`}>
                <Link
                  className="flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/30 p-3 text-center text-sm text-muted-foreground transition-colors duration-200 hover:border-primary/50 motion-reduce:transition-none"
                  to={routes.box()}
                  data-test={`party-list__empty-slot-${emptySlot}-link`}
                >
                  <IconPlus className="size-5" /> Add from your Box
                </Link>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
