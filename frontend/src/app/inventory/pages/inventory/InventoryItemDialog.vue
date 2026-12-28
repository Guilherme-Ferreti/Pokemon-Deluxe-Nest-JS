<template>
  <Dialog v-model:open="isOpen">
    <DialogContent data-test="inventory-item-dialog">
      <DialogHeader class="flex-row items-start gap-4 text-left">
        <ItemSprite
          class="size-16 shrink-0"
          :name="item.name"
          :url="item.sprite"
        />
        <div class="flex min-w-0 flex-col gap-1">
          <div class="flex flex-wrap items-center gap-1">
            <DialogTitle>{{ item.name }}</DialogTitle>
            <Badge
              v-if="isXpShare(item)"
              variant="secondary"
            >
              Key item
            </Badge>
          </div>
          <DialogDescription>{{ item.description }}</DialogDescription>
          <p
            v-if="!isXpShare(item)"
            class="text-sm tabular-nums"
          >
            You own
            <span class="font-semibold">{{ formatNumber(item.quantity) }}</span>
          </p>
        </div>
      </DialogHeader>
      <slot />
      <DialogFooter>
        <DialogClose as-child>
          <Button
            type="button"
            variant="ghost"
          >
            Close
          </Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import ItemSprite from '@/shared/components/game/ItemSprite.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { formatNumber } from '@/shared/lib/utils';
import { isXpShare } from '../../lib/xp-share';
import type { OwnedItem } from '../../types/inventory';

defineProps<{
  item: OwnedItem;
}>();

const isOpen = defineModel<boolean>('open', { required: true });
</script>
