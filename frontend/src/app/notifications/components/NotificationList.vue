<template>
  <div class="flex items-center justify-between gap-2 px-2 py-1">
    <h2 class="text-sm font-semibold">Notifications</h2>
    <AppButton
      v-if="unread.count > 0"
      type="button"
      variant="ghost"
      size="sm"
      data-test="notification-bell__mark-all-read-button"
      :loading="isMarkingRead"
      @click="markAllAsRead"
    >
      Mark all as read
    </AppButton>
  </div>
  <AppErrorState
    v-if="latest.hasFailed && !latest.data"
    title="We couldn't load your notifications"
    data-test="notification-bell__error-state"
    :icon="IconBell"
    @retry="latest.reload"
  />
  <AppSkeletonGroup
    v-else-if="!latest.data"
    class="flex flex-col gap-2 p-2"
    label="Loading your notifications"
  >
    <Skeleton
      v-for="index in 3"
      :key="index"
      class="h-9"
    />
  </AppSkeletonGroup>
  <p
    v-else-if="latest.data.notifications.length === 0"
    class="px-2 py-6 text-center text-sm text-muted-foreground"
    data-test="notification-bell__empty-state"
  >
    No notifications yet
  </p>
  <ul
    v-else
    class="flex max-h-96 flex-col overflow-y-auto"
    data-test="notification-bell__list"
  >
    <li
      v-for="notification in latest.data.notifications"
      :key="notification.id"
    >
      <RouterLink
        class="flex items-start gap-2.5 rounded-md p-2 hover:bg-muted"
        :to="notificationLink(notification)"
        :data-test="`notification-bell__${notification.kind}-item`"
        @click="$emit('navigate')"
      >
        <span
          class="mt-1.5 size-2 shrink-0 rounded-full"
          :class="{ 'bg-primary': !notification.isRead }"
          aria-hidden="true"
        />
        <span class="flex flex-col gap-0.5">
          <span class="text-sm">{{ describeNotification(notification) }}</span>
          <span class="text-xs text-muted-foreground">
            {{ formatTimeAgo(notification.createdAt) }}
          </span>
          <span
            v-if="!notification.isRead"
            class="sr-only"
          >
            Unread
          </span>
        </span>
      </RouterLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { IconBell } from '@tabler/icons-vue';
import { ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useApiData } from '@/shared/composables/useApiData';
import { apiPost } from '@/shared/lib/api';
import { formatTimeAgo } from '@/shared/lib/time';
import { useUnreadNotifications } from '../composables/useUnreadNotifications';
import { describeNotification, notificationLink } from '../lib/notifications';
import type { LatestNotifications } from '../types/notification';

defineEmits<{
  navigate: [];
}>();

const unread = useUnreadNotifications();
const latest = useApiData<LatestNotifications>(() => '/notifications');

const isMarkingRead = ref(false);

watch(
  () => latest.data,
  (data) => {
    if (data) unread.setCount(data.unreadCount);
  },
);

async function markAllAsRead() {
  isMarkingRead.value = true;

  try {
    await apiPost('/notifications/read', {});
    await latest.reload();
  } catch {
    //
  } finally {
    isMarkingRead.value = false;
  }
}
</script>
