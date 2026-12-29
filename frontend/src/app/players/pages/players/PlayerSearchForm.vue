<template>
  <form
    class="w-full sm:w-64"
    role="search"
    data-test="player-search-form"
    @submit.prevent="form.submit"
  >
    <AppInput
      v-model="form.values.search"
      type="search"
      name="search"
      placeholder="Search by username"
      aria-label="Search players by username"
      autocomplete="off"
      :icon="IconSearch"
    />
  </form>
</template>

<script setup lang="ts">
import { IconSearch } from '@tabler/icons-vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import { useSearchForm } from '@/shared/composables/useSearchForm';
import { usePlayersFilters } from '../../composables/usePlayersFilters';

const form = useSearchForm(usePlayersFilters());
</script>
