<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <SidebarMenuButton
            size="lg"
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            data-test="sidebar__user-menu-button"
          >
            <Avatar class="size-8 rounded-lg">
              <AvatarImage
                :src="user.avatar"
                :alt="user.username"
              />
              <AvatarFallback class="rounded-lg">
                {{ user.initials }}
              </AvatarFallback>
            </Avatar>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-medium">{{ user.username }}</span>
              <span class="truncate text-xs">{{ user.email }}</span>
            </div>
            <IconSelector class="ml-auto size-4" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
          align="end"
          :side="sidebar.isMobile.value ? 'bottom' : 'right'"
          :side-offset="4"
        >
          <DropdownMenuLabel class="p-0 font-normal">
            <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              <Avatar class="size-8 rounded-lg">
                <AvatarImage
                  :src="user.avatar"
                  :alt="user.username"
                />
                <AvatarFallback class="rounded-lg">
                  {{ user.initials }}
                </AvatarFallback>
              </Avatar>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-semibold">{{ user.username }}</span>
                <span class="truncate text-xs">{{ user.email }}</span>
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              as-child
              data-test="sidebar__profile-link"
            >
              <RouterLink :to="profileRoute">
                <IconUser />
                My profile
              </RouterLink>
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <IconPalette />
                Theme
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup v-model="mode">
                    <DropdownMenuRadioItem value="light">
                      <IconSun />
                      Light
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="dark">
                      <IconMoon />
                      Dark
                    </DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            data-test="sidebar__logout-button"
            :disabled="session.isLoggingOut"
            @select.prevent="logout"
          >
            <Spinner v-if="session.isLoggingOut" />
            <IconLogout v-else />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>

<script setup lang="ts">
import {
  IconSelector,
  IconLogout,
  IconUser,
  IconPalette,
  IconSun,
  IconMoon,
} from '@tabler/icons-vue';
import { useColorMode } from '@vueuse/core';
import { computed } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useSession } from '@/app/auth/composables/useSession';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/shared/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import DropdownMenuRadioGroup from '@/shared/components/ui/dropdown-menu/DropdownMenuRadioGroup.vue';
import DropdownMenuRadioItem from '@/shared/components/ui/dropdown-menu/DropdownMenuRadioItem.vue';
import DropdownMenuSubContent from '@/shared/components/ui/dropdown-menu/DropdownMenuSubContent.vue';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/shared/components/ui/sidebar';
import { Spinner } from '@/shared/components/ui/spinner';
import { nameInitials } from '@/shared/lib/utils';

const router = useRouter();
const session = useSession();
const sidebar = useSidebar();
const mode = useColorMode();

const user = computed(() => ({
  username: session.user?.username ?? '',
  email: session.user?.email ?? '',
  avatar: '',
  initials: nameInitials(session.user?.username ?? ''),
}));

const profileRoute = computed(() =>
  session.user
    ? { name: 'player', params: { username: session.user.username } }
    : { name: 'players' },
);

async function logout() {
  await session.logout();

  if (!session.user) await router.push({ name: 'home' });
}
</script>
