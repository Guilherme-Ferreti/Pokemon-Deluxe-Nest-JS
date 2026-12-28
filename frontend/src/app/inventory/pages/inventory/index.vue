<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Inventory"
      description="Everything you own."
    />
    <template v-if="inventory.data">
      <InventoryTabs
        :inventory="inventory.data"
        @select="openItemDialog"
      />
      <InventoryItemDialog
        v-if="selectedItem"
        v-model:open="isItemDialogOpen"
        :item="selectedItem"
      >
        <XpShareSwitch
          v-if="isXpShare(selectedItem)"
          :is-enabled="inventory.data.isXpShareEnabled"
          :loading="inventory.isSavingXpShare"
          @change="inventory.setXpShare"
        />
      </InventoryItemDialog>
    </template>
    <AppErrorState
      v-else-if="inventory.hasFailed"
      title="We couldn't load your inventory"
      data-test="inventory__error-state"
      :icon="IconXMark"
      @retry="inventory.reload"
    />
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-4"
      label="Loading your inventory"
    >
      <Skeleton class="h-9 w-full max-w-md" />
      <div class="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-4">
        <Skeleton
          v-for="index in 12"
          :key="index"
          class="h-28 rounded-xl"
        />
      </div>
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconXMark } from '@tabler/icons-vue';
import { ref } from 'vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useInventory } from '../../composables/useInventory';
import { isXpShare } from '../../lib/xp-share';
import type { OwnedItem } from '../../types/inventory';
import InventoryItemDialog from './InventoryItemDialog.vue';
import InventoryTabs from './InventoryTabs.vue';
import XpShareSwitch from './XpShareSwitch.vue';

const inventory = useInventory();

const isItemDialogOpen = ref(false);
const selectedItem = ref<OwnedItem>();

const breadcrumbs = [
  { name: 'Inventory', to: { name: 'inventory' } },
  { name: 'List' },
];

function openItemDialog(item: OwnedItem) {
  selectedItem.value = item;
  isItemDialogOpen.value = true;
}
</script>
