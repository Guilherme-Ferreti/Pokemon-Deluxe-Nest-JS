<template>
  <SidebarMenu data-test="sidebar-nav-money">
    <SidebarMenuItem>
      <SidebarMenuButton
        as="div"
        class="cursor-default hover:bg-transparent active:bg-transparent"
        :tooltip="`Your money: ${formatMoney(money)}`"
      >
        <span
          class="hidden w-4 text-center font-medium group-data-[collapsible=icon]:inline"
          aria-hidden="true"
        >
          ₽
        </span>
        <span class="sr-only">Your money:</span>
        <MoneyAmount
          class="font-medium group-data-[collapsible=icon]:hidden"
          :amount="money"
        />
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useSession } from '@/app/auth/composables/useSession';
import MoneyAmount from '@/shared/components/game/MoneyAmount.vue';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/shared/components/ui/sidebar';
import { formatMoney } from '@/shared/lib/utils';

const session = useSession();

const money = computed(() => session.user?.money ?? 0);
</script>
