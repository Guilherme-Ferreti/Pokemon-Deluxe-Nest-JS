<template>
  <IncubatorCard
    :data-test="`incubator-${index}-card--not-purchased`"
    :index="index"
    :badge="{ icon: IconLock, text: 'Not purchased' }"
  >
    <template #picture>
      <div
        class="mx-auto flex size-12 items-center justify-center rounded-full border-2 border-dashed border-muted-foreground/40"
      >
        <IconLock class="size-6 text-muted-foreground/70" />
      </div>
    </template>
    This incubator has not been purchased yet
    <template #footer>
      <div class="flex flex-col items-center gap-3">
        <span
          class="text-sm"
          :data-test="`incubator-${index}-card--not-purchased__price-indicator`"
        >
          <span
            v-if="price === 0"
            class="text-muted-foreground"
          >
            Free
          </span>
          <MoneyAmount
            v-else
            class="text-xs font-medium"
            :amount="price"
          />
        </span>
        <AppButton
          type="button"
          variant="outline"
          size="sm"
          :data-test="`incubator-${index}-card--not-purchased__purchase-button`"
          :loading="loading"
          :disabled="disabled || !canAfford"
          @click="$emit('purchase')"
        >
          Purchase
        </AppButton>
      </div>
    </template>
  </IncubatorCard>
</template>

<script setup lang="ts">
import { IconLock } from '@tabler/icons-vue';
import { computed } from 'vue';
import { useSession } from '@/app/auth/composables/useSession';
import AppButton from '@/shared/components/form/AppButton.vue';
import MoneyAmount from '@/shared/components/game/MoneyAmount.vue';
import IncubatorCard from './IncubatorCard.vue';

const props = defineProps<{
  index: number;
  price: number;
  loading: boolean;
  disabled: boolean;
}>();

defineEmits<{
  purchase: [];
}>();

const session = useSession();

const canAfford = computed(() => (session.user?.money ?? 0) >= props.price);
</script>
