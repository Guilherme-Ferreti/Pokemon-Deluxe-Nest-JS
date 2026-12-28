<template>
  <AppButton
    v-if="pokemon.isLocked"
    type="button"
    variant="ghost"
    data-test="pokemon-lock-dialog__unlock-button"
    :loading="lock.isRunning"
    @click="lock.run(false)"
  >
    <IconLock v-if="!lock.isRunning" />
    Locked
  </AppButton>
  <AlertDialog
    v-else
    v-model:open="isOpen"
  >
    <AlertDialogTrigger as-child>
      <Button
        type="button"
        variant="ghost"
        data-test="pokemon-lock-dialog__open-button"
      >
        <IconLockOpen />
        Unlocked
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent data-test="pokemon-lock-dialog">
      <AlertDialogHeader>
        <AlertDialogTitle>Lock {{ pokemon.name }}?</AlertDialogTitle>
        <AlertDialogDescription>
          A locked Pokémon can't be released or traded until you unlock it. You
          can still battle with it, train it and use items on it.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="lock.isRunning"
          >Not now</AlertDialogCancel
        >
        <AppButton
          type="button"
          data-test="pokemon-lock-dialog__lock-button"
          :loading="lock.isRunning"
          @click="lock.run(true)"
        >
          Lock
        </AppButton>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup lang="ts">
import { IconLock, IconLockOpen } from '@tabler/icons-vue';
import { ref } from 'vue';
import { toast } from 'vue-sonner';
import AppButton from '@/shared/components/form/AppButton.vue';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/components/ui/alert-dialog';
import { Button } from '@/shared/components/ui/button';
import { apiPost } from '@/shared/lib/api';
import { usePokemonAction } from '../../composables/usePokemonAction';
import type { PokemonDetails } from '../../types/pokemon-details';

const props = defineProps<{
  pokemon: PokemonDetails;
}>();

const isOpen = ref(false);

const lock = usePokemonAction({
  send: (isLocked: boolean) =>
    apiPost<void>(`/box/${props.pokemon.id}/lock`, { isLocked }),
  onSuccess: (_, isLocked) => {
    isOpen.value = false;

    toast.success(isLocked ? 'Locked' : 'Unlocked', {
      description: isLocked
        ? `${props.pokemon.name} can't be released or traded until you unlock it.`
        : `${props.pokemon.name} can be released and traded again.`,
    });
  },
});
</script>
