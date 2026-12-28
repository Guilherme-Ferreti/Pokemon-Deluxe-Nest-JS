<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Your Party"
      description="The first Pokémon leads every battle. Drag to change the order."
    />
    <AppSection>
      <PartyList />
    </AppSection>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import AppSection from '@/shared/components/content/AppSection.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import PartyList from './PartyList.vue';

const breadcrumbs = [
  { name: 'Party', to: { name: 'party' } },
  { name: 'List' },
];
</script>
