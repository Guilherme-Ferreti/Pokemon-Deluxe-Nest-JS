<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset>
      <div
        class="mx-auto w-full pt-4 pr-4 pb-6"
        :class="{
          '4xl:pr-0 max-w-4xl': pageSize === 'small',
          '6xl:pr-0 max-w-6xl': pageSize === 'default',
        }"
      >
        <div class="mb-4 flex min-h-9 items-start justify-between gap-2">
          <AppBreadcrumbs
            v-if="breadcrumbs"
            :breadcrumbs="breadcrumbs"
          />
          <div class="ml-auto shrink-0">
            <NotificationBell />
          </div>
        </div>
        <div class="@container/main-content space-y-8">
          <slot />
        </div>
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';
import NotificationBell from '@/app/notifications/components/NotificationBell.vue';
import AppBreadcrumbs from '@/shared/components/layout/AppBreadcrumbs.vue';
import AppSidebar from '@/shared/components/layout/AppSidebar.vue';
import { SidebarInset, SidebarProvider } from '@/shared/components/ui/sidebar';

interface AuthenticatedLayoutProps {
  pageSize?: 'small' | 'default';
  breadcrumbs?: { name: string; to?: RouteLocationRaw }[];
}

withDefaults(defineProps<AuthenticatedLayoutProps>(), {
  pageSize: 'default',
});
</script>
