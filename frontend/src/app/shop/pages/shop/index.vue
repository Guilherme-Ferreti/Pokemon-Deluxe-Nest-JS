<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Shop"
      description="Buy balls, evolution items and today's TMs."
    />
    <ShopTabs
      v-if="shop.data"
      :shop="shop.data"
      @refresh="shop.reload"
    />
    <AppErrorState
      v-else-if="shop.hasFailed"
      title="We couldn't load the Shop"
      data-test="shop__error-state"
      :icon="IconXMark"
      @retry="shop.reload"
    />
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-4"
      label="Loading the Shop"
    >
      <Skeleton class="h-9 w-full max-w-xs" />
      <Skeleton class="h-160 rounded-xl" />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconXMark } from '@tabler/icons-vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useShop } from '../../composables/useShop';
import ShopTabs from './ShopTabs.vue';

const shop = useShop();

const breadcrumbs = [{ name: 'Shop', to: { name: 'shop' } }, { name: 'List' }];
</script>
