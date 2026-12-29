import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { formatJoinDate } from '@/shared/lib/time';
import { nameInitials } from '@/shared/lib/utils';
import type { PlayerProfile } from '../../types/player';

type PlayerHeaderCardProps = {
  player: PlayerProfile;
};

export function PlayerHeaderCard({ player }: PlayerHeaderCardProps) {
  return (
    <Card
      className="flex-row items-center gap-4 p-6"
      data-test="player-header-card"
    >
      <Avatar className="size-14 rounded-lg">
        <AvatarFallback className="rounded-lg text-lg font-semibold">
          {nameInitials(player.name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1
            className="text-2xl font-bold text-foreground"
            data-test="player-header-card__name"
          >
            {player.name}
          </h1>
          {player.isOwnProfile && (
            <Badge
              variant="secondary"
              data-test="player-header-card__own-profile-indicator"
            >
              This is you
            </Badge>
          )}
        </div>
        <span className="text-sm text-muted-foreground">
          {formatJoinDate(player.joinedAt)}
        </span>
      </div>
    </Card>
  );
}
