<template>
  <InputGroup class="w-32">
    <InputGroupAddon align="inline-start">
      <InputGroupButton
        type="button"
        size="icon-xs"
        aria-label="Fewer"
        data-test="quantity-input__fewer-button"
        :disabled="disabled || quantity <= 1"
        @click="quantity--"
      >
        <IconMinus />
      </InputGroupButton>
    </InputGroupAddon>
    <InputGroupInput
      type="number"
      class="[appearance:textfield] text-center [&::-webkit-inner-spin-button]:appearance-none"
      min="1"
      data-test="quantity-input__input"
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

const props = defineProps<{
  label: string;
  max: number;
  disabled?: boolean;
}>();

const quantity = defineModel<number>({ required: true });

// What is typed can be empty or out of range until the input loses focus.
const text = ref(String(quantity.value));

function handleInput(value: string | number) {
  text.value = String(value);
  quantity.value = toQuantity(text.value);
}

function toQuantity(value: string) {
  return Math.min(props.max, Math.max(1, Math.floor(Number(value)) || 1));
}

function showQuantity() {
  text.value = String(quantity.value);
}

watch(quantity, (value) => {
  if (toQuantity(text.value) !== value) showQuantity();
});
</script>
