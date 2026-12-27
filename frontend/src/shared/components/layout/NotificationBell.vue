<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        data-test="notification-bell__open-button"
        aria-label="Notifications"
      >
        <IconBell />
      </Button>
    </PopoverTrigger>
    <PopoverContent
      align="end"
      class="flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-1 p-2"
      aria-label="Notifications"
      data-test="notification-bell__popover"
    >
      <h2 class="px-2 py-1 text-sm font-semibold">Notifications</h2>
      <p
        class="px-2 py-6 text-center text-sm text-muted-foreground"
        data-test="notification-bell__empty-state"
      >
        No notifications yet
      </p>
    </PopoverContent>
  </Popover>
</template>

<script setup lang="ts">
import { IconBell } from '@tabler/icons-vue';
import { Button } from '@/shared/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
</script>
