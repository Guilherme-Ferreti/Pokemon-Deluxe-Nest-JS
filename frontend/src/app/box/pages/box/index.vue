<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Your Box"
      description="Manage your caught Pokémon."
    />
    <AppSection>
      <PokemonSearchForm />
      <PokemonGrid />
    </AppSection>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import AppSection from '@/shared/components/content/AppSection.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import PokemonGrid from './PokemonGrid.vue';
import PokemonSearchForm from './PokemonSearchForm.vue';

const breadcrumbs = [{ name: 'Box', to: { name: 'box' } }, { name: 'List' }];
</script>
