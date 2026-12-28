<template>
  <Avatar class="size-12 rounded-lg">
    <AvatarImage
      v-if="sprite"
      :src="sprite"
      :alt="name"
    />
    <AvatarFallback class="rounded-lg">
      <IconUser class="size-5" />
    </AvatarFallback>
  </Avatar>
</template>

<script setup lang="ts">
import { IconUser } from '@tabler/icons-vue';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/shared/components/ui/avatar';

defineProps<{
  name: string;
  sprite?: string | null;
}>();
</script>
