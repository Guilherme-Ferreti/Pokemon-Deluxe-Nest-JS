<template>
  <AppErrorState
    v-if="party.hasFailed"
    title="We couldn't load your party"
    data-test="party-list__error-state"
    :icon="IconPokeball"
    @retry="party.reload"
  />
  <AppSkeletonGroup
    v-else-if="!party.data"
    label="Loading your party"
  >
    <Skeleton class="h-80 rounded-xl" />
  </AppSkeletonGroup>
  <div
    v-else
    class="flex flex-col gap-4"
  >
    <BattleInProgressNotice
      v-if="party.data.isBattleOngoing"
      description="Your party can't change until it ends."
    />
    <Card
      class="@container/party gap-3"
      data-test="party-list"
    >
      <CardHeader class="flex items-center justify-between gap-2">
        <CardTitle>Party</CardTitle>
        <span
          class="text-xs text-muted-foreground tabular-nums"
          data-test="party-list__count-indicator"
        >
          {{ party.data.members.length }} / {{ party.data.maxSize }}
        </span>
      </CardHeader>
      <CardContent>
        <ol
          class="grid grid-cols-1 gap-3 @md/party:grid-cols-3 @4xl/party:grid-cols-6"
          aria-label="Party in sending-out order"
        >
          <PartySlot
            v-for="(member, index) in party.data.members"
            :key="member.id"
            :member="member"
            :position="index + 1"
            :is-last="index === party.data.members.length - 1"
            :can-move="!party.data.isBattleOngoing"
            @move-earlier="party.moveMember(index, index - 1)"
            @move-later="party.moveMember(index, index + 1)"
            @drag-start="draggedIndex = index"
            @drag-end="draggedIndex = undefined"
            @drop="dropOn(index)"
          />
          <li
            v-for="emptySlot in party.data.maxSize - party.data.members.length"
            :key="`empty-${emptySlot}`"
          >
            <RouterLink
              class="flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/30 p-3 text-center text-sm text-muted-foreground transition-colors duration-200 hover:border-primary/50 motion-reduce:transition-none"
              :to="{ name: 'box' }"
              :data-test="`party-list__empty-slot-${emptySlot}-link`"
            >
              <IconPlus class="size-5" />
              Add from your Box
            </RouterLink>
          </li>
        </ol>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { IconPlus, IconPokeball } from '@tabler/icons-vue';
import { ref } from 'vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import BattleInProgressNotice from '@/shared/components/game/BattleInProgressNotice.vue';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useParty } from '../../composables/useParty';
import PartySlot from './PartySlot.vue';

const party = useParty();

const draggedIndex = ref<number>();

function dropOn(index: number) {
  if (draggedIndex.value === undefined) return;

  void party.moveMember(draggedIndex.value, index);

  draggedIndex.value = undefined;
}
</script>
