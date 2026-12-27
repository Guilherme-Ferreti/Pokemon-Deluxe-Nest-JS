<template>
  <div
    class="flex w-full flex-col items-center justify-center gap-2 @xl/section:flex-row @xl/section:justify-between"
  >
    <p
      class="text-sm text-muted-foreground"
      data-test="pagination__summary"
    >
      Showing {{ list.from }} to {{ list.to }} of {{ list.total }} results
    </p>
    <Pagination
      :page="list.currentPage"
      :items-per-page="list.perPage"
      :total="list.total"
      :show-edges="true"
      :sibling-count="1"
      @update:page="goToPage"
    >
      <PaginationContent
        v-slot="{ items }"
        class="gap-0 @xl/section:gap-1"
      >
        <PaginationPrevious />
        <template
          v-for="(item, index) in items"
          :key="index"
        >
          <PaginationItem
            v-if="item.type === 'page'"
            class="size-8 @xl/section:size-9"
            :value="item.value"
            :is-active="item.value === list.currentPage"
          >
            {{ item.value }}
          </PaginationItem>
          <PaginationEllipsis
            v-else
            class="size-8 @xl/section:size-9"
          />
        </template>
        <PaginationNext />
      </PaginationContent>
    </Pagination>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/shared/components/ui/pagination';
import type { PaginatedList } from '@/shared/types/list';

const props = defineProps<{
  list: PaginatedList<unknown>;
  scrollToTop?: boolean;
}>();

const route = useRoute();
const router = useRouter();

async function goToPage(page: number) {
  await router.push({ query: { ...route.query, page } });

  if (props.scrollToTop) window.scrollTo({ top: 0 });
}
</script>
