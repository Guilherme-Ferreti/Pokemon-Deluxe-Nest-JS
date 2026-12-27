<template>
  <Popover @close="$emit('close')">
    <Tooltip>
      <TooltipTrigger as-child>
        <PopoverTrigger as-child>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Sort"
          >
            <IconArrowsDownUp />
          </Button>
        </PopoverTrigger>
      </TooltipTrigger>
      <TooltipContent>Sort</TooltipContent>
      <PopoverContent class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <h2 class="text-lg leading-none font-semibold">Sort</h2>
          <p class="text-sm text-muted-foreground">
            Use these options to sort your results.
          </p>
        </div>
        <AppSelect
          v-model="selectedSort"
          name="sort"
          label="Sort by"
          placeholder="Choose a value"
          :options="sortOptions"
        />
        <AppSelect
          v-model="selectedDir"
          name="dir"
          label="Direction"
          placeholder="Choose a value"
          :options="dirOptions"
        />
        <div class="flex">
          <PopoverClose as-child>
            <Button
              type="button"
              variant="outline"
              @click="resetSort"
            >
              Reset
            </Button>
          </PopoverClose>
          <PopoverClose as-child>
            <Button
              type="button"
              class="ml-auto"
              @click="$emit('apply')"
            >
              Apply
            </Button>
          </PopoverClose>
        </div>
      </PopoverContent>
    </Tooltip>
  </Popover>
</template>

<script setup lang="ts">
import { IconArrowsDownUp } from '@tabler/icons-vue';
import { PopoverClose } from 'reka-ui';
import AppSelect from '@/shared/components/form/AppSelect.vue';
import { Button } from '@/shared/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { sortDirectionLabels, toOptions } from '@/shared/lib/labels';
import {
  boxSortLabels,
  defaultBoxDir,
  defaultBoxSort,
  type BoxFilters,
} from '../../types/box-filters';

const emit = defineEmits<{
  apply: [];
  close: [];
}>();

const selectedSort = defineModel<BoxFilters['sort']>('sort', {
  required: true,
});

const selectedDir = defineModel<BoxFilters['dir']>('dir', { required: true });

const sortOptions = toOptions(boxSortLabels);
const dirOptions = toOptions(sortDirectionLabels);

function resetSort() {
  selectedSort.value = defaultBoxSort;
  selectedDir.value = defaultBoxDir;

  emit('apply');
}
</script>
