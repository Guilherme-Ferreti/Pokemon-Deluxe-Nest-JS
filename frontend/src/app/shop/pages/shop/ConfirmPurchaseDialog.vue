<template>
  <AlertDialog v-model:open="isOpen">
    <AlertDialogContent data-test="confirm-purchase-dialog">
      <AlertDialogHeader>
        <AlertDialogTitle>
          Buy {{ quantity }}x {{ itemName }} for {{ formatMoney(totalPrice) }}?
        </AlertDialogTitle>
        <AlertDialogDescription>
          You'll have {{ formatMoney(moneyLeft) }} left.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="loading">Not now</AlertDialogCancel>
        <AppButton
          type="button"
          data-test="confirm-purchase-dialog__confirm-button"
          :loading="loading"
          @click="$emit('confirm')"
        >
          Buy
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
import { formatMoney } from '@/shared/lib/utils';

defineProps<{
  itemName: string;
  quantity: number;
  totalPrice: number;
  moneyLeft: number;
  loading: boolean;
}>();

defineEmits<{
  confirm: [];
}>();

const isOpen = defineModel<boolean>('open', { required: true });
</script>
