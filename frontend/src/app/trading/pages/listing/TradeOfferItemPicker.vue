<template>
  <div class="flex flex-col gap-3">
    <AppInput
      v-model="search"
      type="search"
      name="itemSearch"
      placeholder="Search your items..."
      :icon="IconSearch"
    />
    <AppErrorState
      v-if="form.hasFailedToLoadItems"
      title="We couldn't load your items"
      data-test="trade-offer-item-picker__error-state"
      :icon="IconBackpack"
      @retry="form.reloadItems"
    />
    <AppSkeletonGroup
      v-else-if="!form.ownedItems"
      class="flex flex-col gap-2"
      label="Loading your items"
    >
      <Skeleton
        v-for="index in 5"
        :key="index"
        class="h-12 rounded-lg"
      />
    </AppSkeletonGroup>
    <p
      v-else-if="visibleItems.length === 0"
      class="text-sm text-muted-foreground"
      data-test="trade-offer-item-picker__empty-text"
    >
      {{
        form.ownedItems.length === 0
          ? "You don't own any items to offer."
          : 'No items match your search.'
      }}
    </p>
    <ul
      v-else
      class="flex flex-col divide-y"
    >
      <li
        v-for="item in visibleItems"
        :key="item.itemId"
        class="flex items-center gap-3 py-2"
        :data-test="`trade-offer-item-picker__item-${item.itemId}`"
      >
        <ItemSprite
          :url="item.sprite"
          :name="item.name"
        />
        <span class="flex flex-1 flex-col text-sm">
          <strong>{{ item.name }}</strong>
          <span class="text-xs text-muted-foreground tabular-nums">
            You own {{ item.quantity }}
          </span>
        </span>
        <AppQuantityInput
          :label="`${item.name} to offer`"
          :min="0"
          :max="item.quantity"
          :disabled="form.isItemLimitReached && form.quantityOf(item) === 0"
          :model-value="form.quantityOf(item)"
          @update:model-value="form.setQuantity(item, $event)"
        />
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { IconBackpack, IconSearch } from '@tabler/icons-vue';
import { computed, ref } from 'vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import AppQuantityInput from '@/shared/components/form/AppQuantityInput.vue';
import ItemSprite from '@/shared/components/game/ItemSprite.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import type { useMakeOfferForm } from '../../composables/useMakeOfferForm';

const props = defineProps<{
  form: ReturnType<typeof useMakeOfferForm>;
}>();

const search = ref('');

const visibleItems = computed(() => {
  const term = search.value.trim().toLowerCase();

  return (props.form.ownedItems ?? []).filter(({ name }) =>
    name.toLowerCase().includes(term),
  );
});
</script>
