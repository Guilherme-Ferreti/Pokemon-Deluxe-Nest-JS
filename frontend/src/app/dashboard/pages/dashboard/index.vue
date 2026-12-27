<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      description="Here's what's happening."
      :title="`Welcome back, ${session.user?.name}!`"
    />
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { useSession } from '@/app/auth/composables/useSession';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';

const session = useSession();

const breadcrumbs = [
  { name: 'Dashboard', to: { name: 'dashboard' } },
  { name: 'Overview' },
];
</script>
