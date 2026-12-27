<template>
  <Field
    data-test="starter-select"
    :data-invalid="!!errorMessage"
  >
    <FieldLabel :for="selectId">Choose your starter</FieldLabel>
    <Select
      v-model="model"
      name="starter"
      :disabled="starters.isLoading || !!starters.error"
    >
      <SelectTrigger
        :id="selectId"
        class="w-full"
        data-test="starter-select__starter-select"
        :aria-invalid="!!errorMessage"
      >
        <SelectValue
          :placeholder="
            starters.isLoading ? 'Loading starters...' : 'Choose a starter'
          "
        />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup
          v-for="region in starters.regions"
          :key="region.name"
        >
          <SelectLabel>{{ region.name }}</SelectLabel>
          <SelectItem
            v-for="starter in region.starters"
            :key="starter.slug"
            :value="starter.slug"
            :data-test="`starter-select__starter-${starter.slug}-item`"
          >
            <SpeciesPortrait
              class="size-6"
              aria-hidden="true"
              :url="starter.portrait"
              :name="starter.name"
            />
            {{ starter.name }}
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
    <FieldError
      v-if="starters.error"
      class="flex items-center justify-between gap-2"
      data-test="starter-select__load-error"
    >
      The starters could not be loaded.
      <Button
        type="button"
        size="sm"
        variant="outline"
        data-test="starter-select__retry-button"
        @click="starters.retry()"
      >
        Try again
      </Button>
    </FieldError>
    <FieldError v-if="errorMessage">{{ errorMessage }}</FieldError>
  </Field>
</template>

<script setup lang="ts">
import { useId } from 'vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Button } from '@/shared/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/shared/components/ui/field';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { useStarterRegions } from '../../composables/useStarterRegions';

defineProps<{
  errorMessage?: string;
}>();

const model = defineModel<string>();

const starters = useStarterRegions();

const selectId = useId();
</script>
