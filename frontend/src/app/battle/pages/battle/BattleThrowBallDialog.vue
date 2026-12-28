<template>
  <Dialog v-model:open="isOpen">
    <DialogTrigger as-child>
      <Button
        type="button"
        variant="outline"
        data-test="battle-throw-ball-dialog__open-button"
        :disabled="battle.isAwaitingSendOut || !!actions.running"
      >
        <IconPokeball class="size-5" />
        Throw ball
      </Button>
    </DialogTrigger>
    <DialogScrollContent
      class="sm:max-w-md"
      data-test="battle-throw-ball-dialog"
    >
      <DialogHeader>
        <DialogTitle>Throw a ball</DialogTitle>
        <DialogDescription>
          A throw uses your turn, so the wild {{ battle.opponent.name }} still
          attacks if it breaks free.
        </DialogDescription>
      </DialogHeader>
      <BallPickerList
        :pokeballs="battle.pokeballs"
        @thrown="isOpen = false"
      />
    </DialogScrollContent>
  </Dialog>
</template>

<script setup lang="ts">
import { IconPokeball } from '@tabler/icons-vue';
import { ref } from 'vue';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogScrollContent,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { useBattleActions } from '../../composables/useBattle';
import type { Battle } from '../../types/battle';
import BallPickerList from './BallPickerList.vue';

defineProps<{
  battle: Battle;
}>();

const actions = useBattleActions();

const isOpen = ref(false);
</script>
