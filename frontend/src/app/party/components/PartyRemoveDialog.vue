<template>
  <AlertDialog v-model:open="isOpen">
    <AlertDialogContent data-test="party-remove-dialog">
      <AlertDialogHeader>
        <AlertDialogTitle>
          Remove {{ pokemonName }} from your party?
        </AlertDialogTitle>
        <AlertDialogDescription>
          It goes to your Box. You can add it back any time.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="loading">Keep in party</AlertDialogCancel>
        <AppButton
          type="button"
          data-test="party-remove-dialog__remove-button"
          :loading="loading"
          @click="$emit('confirm')"
        >
          Remove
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
} from '@/shared/components/ui/alert-dialog';

defineProps<{
  pokemonName: string;
  loading: boolean;
}>();

defineEmits<{
  confirm: [];
}>();

const isOpen = defineModel<boolean>('open', { required: true });
</script>
