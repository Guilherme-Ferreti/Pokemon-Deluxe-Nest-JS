import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Card } from '@/shared/components/ui/card';
import { routes } from '@/shared/lib/routes';
import { formatJoinDate } from '@/shared/lib/time';
import { cn, nameInitials } from '@/shared/lib/utils';
import type { PlayerSummary } from '../../types/player';

type PlayerListProps = ComponentProps<typeof Card> & {
  players: PlayerSummary[];
  className?: string;
};

export function PlayerList({ players, className, ...props }: PlayerListProps) {
  return (
    <Card
      className={cn('gap-0 py-0', className)}
      {...props}
    >
      <ul
        className="divide-y"
        data-test="player-list"
      >
        {players.map((player) => (
          <li key={player.id}>
            <Link
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
              to={routes.player(player.id)}
              data-test={`player-list__player-${player.id}-link`}
            >
              <Avatar className="size-9 rounded-lg">
                <AvatarFallback className="rounded-lg text-sm font-semibold">
                  {nameInitials(player.name)}
                </AvatarFallback>
              </Avatar>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold text-foreground">
                  {player.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatJoinDate(player.joinedAt)}
                </span>
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">
                Pokédex {player.pokedexPercentage}%
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
