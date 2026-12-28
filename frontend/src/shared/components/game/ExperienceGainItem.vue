<template>
  <li class="flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm">
    <SpeciesPortrait
      class="size-10 shrink-0"
      :url="gain.portrait"
      :name="gain.name"
    />
    <span class="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1">
      <PokemonDisplayName
        class="font-semibold wrap-anywhere"
        :name="gain.name"
        :gender="gain.gender"
      />
      <span
        v-if="gain.isAtMaxLevel"
        class="text-muted-foreground"
      >
        Max level
      </span>
      <span
        v-else
        class="font-semibold text-green-700 tabular-nums dark:text-green-400"
      >
        +{{ gain.earnedExperience.toLocaleString('en-US') }} XP
        <template v-if="isSaved">saved</template>
      </span>
      <span
        v-if="gain.isFromExperienceShare"
        class="text-muted-foreground"
      >
        via XP Share
      </span>
      <Badge
        v-if="gain.levelAfter > gain.levelBefore"
        variant="outline"
        class="ml-auto rounded-md bg-card text-sm font-semibold"
      >
        Level up! {{ gain.levelBefore }} → {{ gain.levelAfter }}
      </Badge>
    </span>
  </li>
</template>

<script setup lang="ts">
import { Badge } from '@/shared/components/ui/badge';
import type { PokemonGender } from '@/shared/lib/labels';
import PokemonDisplayName from './PokemonDisplayName.vue';
import SpeciesPortrait from './SpeciesPortrait.vue';

defineProps<{
  gain: {
    name: string;
    portrait: string | null;
    gender: PokemonGender;
    earnedExperience: number;
    levelBefore: number;
    levelAfter: number;
    isAtMaxLevel: boolean;
    isFromExperienceShare?: boolean;
  };
  /** It's only paid later. */
  isSaved?: boolean;
}>();
</script>
