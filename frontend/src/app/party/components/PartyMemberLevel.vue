<template>
  <span class="text-xs text-muted-foreground tabular-nums">
    Lv {{ member.level
    }}<template v-if="member.boost > 0"> · +{{ member.boost }}</template>
  </span>
</template>

<script setup lang="ts">
import type { PartyMember } from '../types/party';

defineProps<{
  member: PartyMember;
}>();
</script>
