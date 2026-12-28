<template>
  <AlertDialog>
    <AlertDialogTrigger as-child>
      <Button
        type="button"
        variant="outline"
        class="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
        data-test="battle-run-dialog__open-button"
        :disabled="!!actions.running"
      >
        Run
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent data-test="battle-run-dialog">
      <AlertDialogHeader>
        <AlertDialogTitle>
          Run from the wild {{ opponentName }}?
        </AlertDialogTitle>
        <AlertDialogDescription>
          You won't get anything for this battle. Your Pokémon are healed either
          way.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="!!actions.running">
          Keep fighting
        </AlertDialogCancel>
        <AppButton
          type="button"
          variant="destructive"
          data-test="battle-run-dialog__run-button"
          :loading="!!actions.running"
          @click="actions.forfeit"
        >
          Run
        </AppButton>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup lang="ts">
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
import { useBattleActions } from '../../composables/useBattle';

defineProps<{
  opponentName: string;
}>();

const actions = useBattleActions();
</script>
