<template>
  <Popover v-model:open="isOpen">
    <PopoverTrigger as-child>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        class="relative"
        data-test="notification-bell__open-button"
        :aria-label="
          unread.count > 0
            ? `Notifications, ${unread.count} unread`
            : 'Notifications'
        "
      >
        <IconBell />
        <span
          v-if="unread.count > 0"
          class="absolute top-0.5 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-none font-semibold text-white tabular-nums"
          aria-hidden="true"
          data-test="notification-bell__unread-indicator"
        >
          {{ unread.count > 99 ? '99+' : unread.count }}
        </span>
      </Button>
    </PopoverTrigger>
    <PopoverContent
      align="end"
      class="flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-1 p-2"
      aria-label="Notifications"
      data-test="notification-bell__popover"
    >
      <NotificationList @navigate="isOpen = false" />
    </PopoverContent>
  </Popover>
</template>

<script setup lang="ts">
import { IconBell } from '@tabler/icons-vue';
import { ref } from 'vue';
import { Button } from '@/shared/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import { useUnreadNotifications } from '../composables/useUnreadNotifications';
import NotificationList from './NotificationList.vue';

const unread = useUnreadNotifications();

const isOpen = ref(false);
</script>
