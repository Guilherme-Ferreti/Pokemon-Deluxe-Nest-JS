<template>
  <Badge
    variant="outline"
    :class="tones[status]"
  >
    {{ labels[status] }}
  </Badge>
</template>

<script setup lang="ts">
import { Badge } from '@/shared/components/ui/badge';
import type { ListingStatus, OfferStatus } from '../types/trade';

type Status = ListingStatus | OfferStatus;

defineProps<{
  status: Status;
}>();

const labels: Record<Status, string> = {
  open: 'Open',
  traded: 'Traded',
  cancelled: 'Cancelled',
  expired: 'Expired',
  pending: 'Pending',
  accepted: 'Accepted',
  declined: 'Declined',
  withdrawn: 'Withdrawn',
};

const neutral = 'text-muted-foreground';
const good =
  'border-green-300 bg-green-100 text-green-800 dark:border-green-700 dark:bg-green-950 dark:text-green-300';

const tones: Record<Status, string> = {
  open: neutral,
  traded: good,
  cancelled: neutral,
  expired: neutral,
  pending:
    'border-yellow-300 bg-yellow-100 text-yellow-800 dark:border-yellow-700 dark:bg-yellow-950 dark:text-yellow-300',
  accepted: good,
  declined: 'border-destructive/40 bg-destructive/10 text-destructive',
  withdrawn: neutral,
};
</script>
