<template>
  <ol class="flex flex-wrap gap-2">
    <li
      v-for="(member, index) in members"
      :key="member.id"
      class="flex flex-[1_1_7rem] flex-col items-center gap-1.5 rounded-lg border p-2.5 text-center text-sm"
      :class="{
        'opacity-60': isBeaten(index),
        'border-primary ring-1 ring-primary': isNext(index),
      }"
      :data-test="`elite-four-members__${index + 1}-item`"
    >
      <TrainerAvatar
        :name="member.fullName"
        :sprite="member.sprite"
      />
      <strong>{{ member.name }}</strong>
      <span class="text-xs text-muted-foreground">
        {{
          member.role === 'champion' ? 'Champion' : `Elite Four · ${index + 1}`
        }}
      </span>
      <span
        v-if="isBeaten(index)"
        class="text-xs"
      >
        Beaten ✓
      </span>
      <span
        v-else-if="isNext(index)"
        class="text-xs font-medium"
      >
        Next
      </span>
    </li>
  </ol>
</template>

<script setup lang="ts">
import TrainerAvatar from '@/shared/components/game/TrainerAvatar.vue';
import type { EliteFourMember } from '../../types/gym';

const props = defineProps<{
  members: EliteFourMember[];
  stage?: number;
}>();

const isBeaten = (index: number) => !!props.stage && index + 1 < props.stage;

const isNext = (index: number) => index + 1 === props.stage;
</script>
