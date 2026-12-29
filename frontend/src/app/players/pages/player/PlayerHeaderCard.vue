<template>
  <Card
    class="flex-row items-center gap-4 p-6"
    data-test="player-header-card"
  >
    <Avatar class="size-14 rounded-lg">
      <AvatarFallback class="rounded-lg text-lg font-semibold">
        {{ nameInitials(player.username) }}
      </AvatarFallback>
    </Avatar>
    <div class="flex flex-col gap-1">
      <div class="flex flex-wrap items-center gap-2">
        <h1
          class="text-2xl font-bold text-foreground"
          data-test="player-header-card__name"
        >
          {{ player.username }}
        </h1>
        <Badge
          v-if="player.isOwnProfile"
          variant="secondary"
          data-test="player-header-card__own-profile-indicator"
        >
          This is you
        </Badge>
      </div>
      <span class="text-sm text-muted-foreground">
        {{ formatJoinDate(player.joinedAt) }}
      </span>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { formatJoinDate } from '@/shared/lib/time';
import { nameInitials } from '@/shared/lib/utils';
import type { PlayerProfile } from '../../types/player';

defineProps<{
  player: PlayerProfile;
}>();
</script>
