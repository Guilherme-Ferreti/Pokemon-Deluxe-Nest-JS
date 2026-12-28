<template>
  <FieldLabel
    :for="switchId"
    data-test="xp-share-switch"
  >
    <Field orientation="horizontal">
      <FieldContent>
        <FieldTitle>Share XP with the whole party</FieldTitle>
        <FieldDescription>
          Turn it off to train only the Pokémon that fight.
        </FieldDescription>
      </FieldContent>
      <Spinner v-if="loading" />
      <Switch
        :id="switchId"
        data-test="xp-share-switch__toggle-button"
        :model-value="isEnabled"
        :disabled="loading"
        :aria-busy="loading"
        @update:model-value="$emit('change', $event)"
      />
    </Field>
  </FieldLabel>
</template>

<script setup lang="ts">
import { useId } from 'vue';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from '@/shared/components/ui/field';
import { Spinner } from '@/shared/components/ui/spinner';
import { Switch } from '@/shared/components/ui/switch';

defineProps<{
  isEnabled: boolean;
  loading: boolean;
}>();

defineEmits<{
  change: [isEnabled: boolean];
}>();

const switchId = useId();
</script>
