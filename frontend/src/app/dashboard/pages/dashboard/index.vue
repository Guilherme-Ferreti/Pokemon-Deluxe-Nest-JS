<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      description="Here's what's happening."
      :title="`Welcome back, ${session.user?.username}!`"
    />
    <div class="grid items-start gap-4 lg:grid-cols-2">
      <WaitingForYouCard />
      <DailyMissionsCard />
      <LatestCapturesCard />
      <RecentTradesCard />
    </div>
    <ShortcutList />
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { useSession } from '@/app/auth/composables/useSession';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import DailyMissionsCard from './DailyMissionsCard.vue';
import LatestCapturesCard from './LatestCapturesCard.vue';
import RecentTradesCard from './RecentTradesCard.vue';
import ShortcutList from './ShortcutList.vue';
import WaitingForYouCard from './WaitingForYouCard.vue';

const session = useSession();

const breadcrumbs = [
  { name: 'Dashboard', to: { name: 'dashboard' } },
  { name: 'Overview' },
];
</script>
