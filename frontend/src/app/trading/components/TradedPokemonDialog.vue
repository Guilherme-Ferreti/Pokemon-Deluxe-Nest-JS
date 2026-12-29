<template>
  <Dialog>
    <DialogTrigger as-child>
      <slot />
    </DialogTrigger>
    <DialogScrollContent
      class="sm:max-w-2xl"
      data-test="traded-pokemon-dialog"
    >
      <DialogHeader class="flex-row items-center gap-4 text-left">
        <SpeciesSprite
          class="size-24 shrink-0"
          :url="pokemon.frontSprite"
          :name="pokemon.name"
        />
        <div class="flex min-w-0 flex-col gap-2">
          <DialogTitle
            class="text-xl"
            data-test="traded-pokemon-dialog__name"
          >
            <PokemonDisplayName
              :name="pokemon.name"
              :gender="pokemon.gender"
            />
          </DialogTitle>
          <div class="flex flex-wrap items-center gap-1">
            <Badge
              variant="secondary"
              class="tabular-nums"
            >
              Lv {{ pokemon.level }}
            </Badge>
            <Badge
              variant="secondary"
              class="tabular-nums"
            >
              Boost +{{ pokemon.boost }}
            </Badge>
            <Badge
              v-if="pokemon.isShiny"
              variant="outline"
              class="border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
            >
              <IconStarFilled />
              Shiny
            </Badge>
            <PokemonTypeBadges :types="pokemon.types" />
          </div>
          <DialogDescription
            class="inline-flex flex-wrap items-center gap-1"
            data-test="traded-pokemon-dialog__catch-text"
          >
            Caught in a
            <span class="inline-flex items-center gap-0.5 text-foreground">
              <ItemSprite
                class="size-5"
                :name="pokemon.pokeball.name"
                :url="pokemon.pokeball.sprite"
              />
              {{ pokemon.pokeball.name }}
            </span>
            <template v-if="pokemon.originalTrainerUsername">
              · Original trainer: {{ pokemon.originalTrainerUsername }}
            </template>
          </DialogDescription>
        </div>
      </DialogHeader>
      <div class="grid gap-6 sm:grid-cols-[12rem_1fr]">
        <section class="flex flex-col gap-2">
          <h3 class="text-sm font-semibold">Stats</h3>
          <dl
            class="flex flex-col divide-y text-sm"
            data-test="traded-pokemon-dialog__stats"
          >
            <div
              v-for="stat in stats"
              :key="stat.key"
              class="flex justify-between gap-2 py-1.5"
            >
              <dt class="text-muted-foreground">{{ stat.title }}</dt>
              <dd
                class="font-medium tabular-nums"
                :data-test="`traded-pokemon-dialog__${stat.key}-indicator`"
              >
                {{ stat.value }}
              </dd>
            </div>
          </dl>
        </section>
        <div class="flex min-w-0 flex-col gap-4">
          <section class="flex flex-col gap-2">
            <h3 class="text-sm font-semibold">Active moves</h3>
            <ul
              v-if="pokemon.activeMoves.length > 0"
              class="flex flex-wrap gap-1.5"
              data-test="traded-pokemon-dialog__active-move-list"
            >
              <TradedMoveChip
                v-for="move in pokemon.activeMoves"
                :key="move.id"
                :move="move"
              />
            </ul>
            <p
              v-else
              class="text-sm text-muted-foreground"
            >
              No active moves
            </p>
          </section>
          <section class="flex flex-col gap-2">
            <h3 class="text-sm font-semibold">
              Known moves
              <span class="font-normal text-muted-foreground tabular-nums">
                · {{ pokemon.knownMoves.length }}
              </span>
            </h3>
            <ul
              class="flex flex-wrap gap-1.5"
              data-test="traded-pokemon-dialog__known-move-list"
            >
              <TradedMoveChip
                v-for="move in pokemon.knownMoves"
                :key="move.id"
                :move="move"
              />
            </ul>
          </section>
        </div>
      </div>
      <DialogFooter>
        <DialogClose as-child>
          <Button
            type="button"
            variant="outline"
          >
            Close
          </Button>
        </DialogClose>
      </DialogFooter>
    </DialogScrollContent>
  </Dialog>
</template>

<script setup lang="ts">
import { IconStarFilled } from '@tabler/icons-vue';
import { computed } from 'vue';
import ItemSprite from '@/shared/components/game/ItemSprite.vue';
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import SpeciesSprite from '@/shared/components/game/SpeciesSprite.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollContent,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { formatMultiplier, formatPercentageChange } from '@/shared/lib/stats';
import type { TradedPokemonDetails } from '../types/trade';
import TradedMoveChip from './TradedMoveChip.vue';

const props = defineProps<{
  pokemon: TradedPokemonDetails;
}>();

const stats = computed(() => [
  {
    key: 'hp',
    title: 'HP',
    value: props.pokemon.stats.hp,
  },
  {
    key: 'attack',
    title: 'Attack',
    value: formatMultiplier(props.pokemon.stats.attack),
  },
  {
    key: 'defense',
    title: 'Damage taken',
    value: formatPercentageChange(props.pokemon.stats.damageTaken),
  },
]);
</script>
