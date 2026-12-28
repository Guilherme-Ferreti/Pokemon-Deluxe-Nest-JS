<template>
  <form
    class="flex flex-wrap items-center justify-center gap-2"
    novalidate
    :data-test="`shop-item-${item.slug}-buy-form`"
    @submit.prevent="handleSubmit"
  >
    <AppQuantityInput
      v-model="form.values.quantity"
      :label="`Quantity of ${item.name}`"
      :max="Math.max(1, roomInStack)"
      :disabled="form.isSubmitting"
    />
    <div class="flex flex-col items-end gap-0.5">
      <AppButton
        type="submit"
        variant="outline"
        class="w-44"
        :data-test="`shop-item-${item.slug}-buy-form__buy-button`"
        :loading="form.isSubmitting"
        :disabled="!canBuy"
      >
        Buy · <MoneyAmount :amount="totalPrice" />
      </AppButton>
      <span
        v-if="isStackFull"
        class="text-xs text-destructive"
        :data-test="`shop-item-${item.slug}-buy-form__stack-full-indicator`"
      >
        Your stack is full
      </span>
    </div>
    <ConfirmPurchaseDialog
      v-model:open="isConfirming"
      :item-name="item.name"
      :quantity="form.values.quantity"
      :total-price="totalPrice"
      :money-left="money - totalPrice"
      :loading="form.isSubmitting"
      @confirm="form.submit"
    />
  </form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useSession } from '@/app/auth/composables/useSession';
import AppButton from '@/shared/components/form/AppButton.vue';
import AppQuantityInput from '@/shared/components/form/AppQuantityInput.vue';
import MoneyAmount from '@/shared/components/game/MoneyAmount.vue';
import { useBuyItemForm } from '../../composables/useBuyItemForm';
import type { BuyableItem } from '../../types/shop';
import ConfirmPurchaseDialog from './ConfirmPurchaseDialog.vue';

const props = defineProps<{
  item: BuyableItem;
  maxStack: number;
  confirmPurchaseOver: number;
}>();

const emit = defineEmits<{
  refresh: [];
}>();

const session = useSession();
const form = useBuyItemForm(props.item, {
  onBought: closeAndRefresh,
  onRefused: closeAndRefresh,
});

const isConfirming = ref(false);

const money = computed(() => session.user?.money ?? 0);
const totalPrice = computed(() => form.values.quantity * props.item.price);
const roomInStack = computed(() => props.maxStack - props.item.ownedQuantity);
const isStackFull = computed(() => roomInStack.value < 1);
const canBuy = computed(
  () => !isStackFull.value && totalPrice.value <= money.value,
);

function handleSubmit() {
  if (!canBuy.value) return;

  if (totalPrice.value > props.confirmPurchaseOver) {
    isConfirming.value = true;
  } else {
    void form.submit();
  }
}

function closeAndRefresh() {
  isConfirming.value = false;
  emit('refresh');
}
</script>
