<template>
  <li
    class="flex min-h-16 items-center gap-2 rounded-lg border bg-card p-2 transition-colors duration-200 motion-reduce:transition-none"
    :class="[
      isLead && 'border-primary/60',
      isDragOver && 'border-primary ring-1 ring-primary',
      isDragged && 'opacity-50',
      isFainted && 'bg-muted/50',
    ]"
    :draggable="canMove"
    :data-test="`tower-team-${position}-slot`"
    @dragstart="startDragging"
    @dragend="stopDragging"
    @dragover.prevent="isDragOver = true"
    @dragleave="isDragOver = false"
    @drop.prevent="dropOnSlot"
  >
    <IconGripVertical
      v-if="canMove"
      class="hidden size-4 shrink-0 cursor-grab text-muted-foreground sm:block"
      aria-hidden="true"
    />
    <Badge
      variant="secondary"
      class="shrink-0 tabular-nums"
      :aria-label="`Position ${position}`"
    >
      {{ position }}
    </Badge>
    <SpeciesPortrait
      class="size-10 shrink-0"
      draggable="false"
      :class="{ grayscale: isFainted }"
      :url="pokemon.portrait"
      :name="pokemon.name"
    />
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
        <PokemonDisplayName
          class="text-sm font-semibold wrap-anywhere"
          :name="pokemon.name"
          :gender="pokemon.gender"
        />
        <span class="text-xs text-muted-foreground tabular-nums">
          Lv {{ pokemon.level }}
          <template v-if="pokemon.boost">· +{{ pokemon.boost }}</template>
        </span>
        <Badge
          v-if="isLead"
          :data-test="`tower-team-${position}-slot__leads-indicator`"
        >
          Leads
        </Badge>
      </span>
      <slot />
    </div>
    <span class="flex shrink-0 flex-col gap-1 sm:flex-row">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        :aria-label="`Move ${pokemon.name} earlier`"
        :data-test="`tower-team-${position}-slot__move-earlier-button`"
        :disabled="position === 1 || !canMove"
        @click="$emit('move-earlier')"
      >
        <IconArrowUp />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        :aria-label="`Move ${pokemon.name} later`"
        :data-test="`tower-team-${position}-slot__move-later-button`"
        :disabled="isLast || !canMove"
        @click="$emit('move-later')"
      >
        <IconArrowDown />
      </Button>
    </span>
  </li>
</template>

<script setup lang="ts">
import {
  IconArrowDown,
  IconArrowUp,
  IconGripVertical,
} from '@tabler/icons-vue';
import { ref } from 'vue';
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import type { PokemonGender } from '@/shared/lib/labels';

const props = defineProps<{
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
}>();

const emit = defineEmits<{
  'move-earlier': [];
  'move-later': [];
  'drag-start': [];
  'drag-end': [];
  drop: [];
}>();

const isDragOver = ref(false);
const isDragged = ref(false);

function startDragging(event: DragEvent) {
  event.dataTransfer?.setData('text/plain', props.pokemon.name);
  isDragged.value = true;
  emit('drag-start');
}

function stopDragging() {
  isDragged.value = false;
  emit('drag-end');
}

function dropOnSlot() {
  isDragOver.value = false;
  emit('drop');
}
</script>
