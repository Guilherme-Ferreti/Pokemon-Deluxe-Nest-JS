<template>
  <SidebarGroup>
    <SidebarMenu>
      <template
        v-for="item in items"
        :key="item.title"
      >
        <SidebarMenuItem v-if="!item.subItems">
          <SidebarMenuButton
            as-child
            :tooltip="item.title"
            :data-active="isCurrentPage(item.to)"
          >
            <AppNavLink
              :title="item.title"
              :to="item.to"
              :icon="item.icon"
              :notice="item.notice"
            />
          </SidebarMenuButton>
        </SidebarMenuItem>
        <Collapsible
          v-else
          as-child
          class="group/collapsible"
          :default-open="
            item.subItems.some((subItem) => isCurrentPage(subItem.to))
          "
        >
          <SidebarMenuItem>
            <CollapsibleTrigger as-child>
              <SidebarMenuButton :tooltip="item.title">
                <component
                  :is="item.icon"
                  v-if="item.icon"
                />
                <span>{{ item.title }}</span>
                <IconChevronRight
                  class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuSubItem
                  v-for="subItem in item.subItems"
                  :key="subItem.title"
                >
                  <SidebarMenuSubButton
                    as-child
                    class="[&>svg]:text-current"
                    :data-active="isCurrentPage(subItem.to)"
                  >
                    <AppNavLink
                      :title="subItem.title"
                      :to="subItem.to"
                      :icon="subItem.icon"
                    />
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      </template>
    </SidebarMenu>
  </SidebarGroup>
</template>

<script setup lang="ts">
import {
  IconArchive,
  IconArrowsExchange,
  IconAward,
  IconBackpack,
  IconBook,
  IconBuildingCastle,
  IconBuildingStore,
  IconChevronRight,
  IconHome,
  IconNurse,
  IconPokeball,
  IconSword,
  IconSwords,
  IconTargetArrow,
  IconTrees,
  IconUserSearch,
  IconUsers,
  type Icon,
} from '@tabler/icons-vue';
import { computed, onMounted } from 'vue';
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router';
import { useClaimableMissions } from '@/app/missions/composables/useClaimableMissions';
import AppNavLink from '@/shared/components/layout/AppNavLink.vue';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from '@/shared/components/ui/sidebar';
import { countOf } from '@/shared/lib/utils';

type NavLink = {
  title: string;
  icon: Icon;
  /** Missing while the page doesn't exist, which disables the link. */
  to?: RouteLocationRaw;
  notice?: string;
};

type NavItem = NavLink & { subItems?: NavLink[] };

const route = useRoute();
const router = useRouter();

const claimableMissions = useClaimableMissions();

const missionsNotice = computed(() =>
  claimableMissions.count > 0
    ? `${countOf(claimableMissions.count, 'reward')} to claim`
    : undefined,
);

const items = computed<NavItem[]>(() => [
  {
    title: 'Dashboard',
    to: { name: 'dashboard' },
    icon: IconHome,
  },
  {
    title: 'Explore',
    to: { name: 'explore' },
    icon: IconTrees,
  },
  {
    title: 'Your Pokemon',
    icon: IconPokeball,
    subItems: [
      {
        title: 'Party',
        to: { name: 'party' },
        icon: IconPokeball,
      },
      {
        title: 'Box',
        to: { name: 'box' },
        icon: IconArchive,
      },
      {
        title: 'Nursery',
        to: { name: 'nursery' },
        icon: IconNurse,
      },
    ],
  },
  {
    title: 'Battle',
    icon: IconSwords,
    subItems: [
      {
        title: 'Trainers',
        to: { name: 'trainers' },
        icon: IconUsers,
      },
      {
        title: 'Gyms',
        to: { name: 'gyms' },
        icon: IconAward,
      },
      {
        title: 'Battle Tower',
        to: { name: 'battle-tower' },
        icon: IconBuildingCastle,
      },
    ],
  },
  {
    title: 'Missions',
    to: { name: 'missions' },
    notice: missionsNotice.value,
    icon: IconTargetArrow,
  },
  {
    title: 'Shop',
    to: { name: 'shop' },
    icon: IconBuildingStore,
  },
  {
    title: 'Inventory',
    to: { name: 'inventory' },
    icon: IconBackpack,
  },
  {
    title: 'Trading',
    to: { name: 'trading' },
    icon: IconArrowsExchange,
  },
  {
    title: 'Players',
    to: { name: 'players' },
    icon: IconUserSearch,
  },
  {
    title: 'Pokédex',
    to: { name: 'pokedex' },
    icon: IconBook,
  },
  {
    title: 'Attackdex',
    to: { name: 'attackdex' },
    icon: IconSword,
  },
]);

onMounted(claimableMissions.loadCount);

function isCurrentPage(to?: RouteLocationRaw) {
  return !!to && router.resolve(to).path === route.path;
}
</script>
