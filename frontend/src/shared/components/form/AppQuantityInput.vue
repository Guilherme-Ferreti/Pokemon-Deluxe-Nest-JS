<template>
  <InputGroup class="w-32">
    <InputGroupAddon align="inline-start">
      <InputGroupButton
        type="button"
        size="icon-xs"
        aria-label="Fewer"
        data-test="quantity-input__fewer-button"
        :disabled="disabled || quantity <= min"
        @click="quantity--"
      >
        <IconMinus />
      </InputGroupButton>
    </InputGroupAddon>
    <InputGroupInput
      type="number"
      class="[appearance:textfield] text-center [&::-webkit-inner-spin-button]:appearance-none"
      data-test="quantity-input__input"
      :min="min"
      :max="max"
      :aria-label="label"
      :disabled="disabled"
      :model-value="text"
      @update:model-value="handleInput"
      @blur="showQuantity"
    />
    <InputGroupAddon align="inline-end">
      <InputGroupButton
        type="button"
        size="icon-xs"
        aria-label="More"
        data-test="quantity-input__more-button"
        :disabled="disabled || quantity >= max"
        @click="quantity++"
      >
        <IconPlus />
      </InputGroupButton>
    </InputGroupAddon>
  </InputGroup>
</template>

<script setup lang="ts">
import { IconMinus, IconPlus } from '@tabler/icons-vue';
import { ref, watch } from 'vue';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/shared/components/ui/input-group';

const props = withDefaults(
  defineProps<{
    label: string;
    min?: number;
    max: number;
    disabled?: boolean;
  }>(),
  { min: 1 },
);

const quantity = defineModel<number>({ required: true });

// What is typed can be empty or out of range until the input loses focus.
const text = ref(String(quantity.value));

function handleInput(value: string | number) {
  text.value = String(value);
  quantity.value = toQuantity(text.value);
}

function toQuantity(value: string) {
  return Math.min(
    props.max,
    Math.max(props.min, Math.floor(Number(value)) || props.min),
  );
}

function showQuantity() {
  text.value = String(quantity.value);
}

watch(quantity, (value) => {
  if (toQuantity(text.value) !== value) showQuantity();
});
</script>
