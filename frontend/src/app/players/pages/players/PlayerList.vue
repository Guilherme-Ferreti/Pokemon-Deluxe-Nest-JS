<template>
  <Card class="gap-0 py-0">
    <ul
      class="divide-y"
      data-test="player-list"
    >
      <li
        v-for="player in players"
        :key="player.id"
      >
        <RouterLink
          class="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
          :to="{ name: 'player', params: { username: player.username } }"
          :data-test="`player-list__player-${player.id}-link`"
        >
          <Avatar class="size-9 rounded-lg">
            <AvatarFallback class="rounded-lg text-sm font-semibold">
              {{ nameInitials(player.username) }}
            </AvatarFallback>
          </Avatar>
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate font-semibold text-foreground">
              {{ player.username }}
            </span>
            <span class="text-xs text-muted-foreground">
              {{ formatJoinDate(player.joinedAt) }}
            </span>
          </span>
          <span class="text-sm text-muted-foreground tabular-nums">
            Pokédex {{ player.pokedexPercentage }}%
          </span>
        </RouterLink>
      </li>
    </ul>
  </Card>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Card } from '@/shared/components/ui/card';
import { formatJoinDate } from '@/shared/lib/time';
import { nameInitials } from '@/shared/lib/utils';
import type { PlayerSummary } from '../../types/player';

defineProps<{
  players: PlayerSummary[];
}>();
</script>
