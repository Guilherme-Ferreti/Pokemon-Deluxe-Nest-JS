import { useSearchParams } from 'react-router';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/shared/components/ui/pagination';
import { useSetQuery } from '@/shared/hooks/useSetQuery';
import { paginationItems } from '@/shared/lib/pagination';
import type { PaginatedList } from '@/shared/types/list';

type AppPaginationProps = {
  list: PaginatedList<unknown>;
  scrollToTop?: boolean;
};

export function AppPagination({ list, scrollToTop }: AppPaginationProps) {
  const [searchParams] = useSearchParams();

  const setQuery = useSetQuery();

  const { currentPage, lastPage } = list;

  async function goToPage(page: number) {
    if (page === currentPage) return;

    await setQuery({
      ...Object.fromEntries(searchParams),
      page: String(page),
    });

    if (scrollToTop) window.scrollTo({ top: 0 });
  }

  return (
    <div className="flex w-full flex-col items-center justify-center gap-2 @xl/section:flex-row @xl/section:justify-between">
      <p
        className="text-sm text-muted-foreground"
        data-test="pagination__summary"
      >
        Showing {list.from} to {list.to} of {list.total} results
      </p>
      <Pagination>
        <PaginationContent className="gap-0 @xl/section:gap-1">
          <PaginationPrevious
            disabled={currentPage <= 1}
            onClick={() => goToPage(currentPage - 1)}
          />
          {paginationItems(currentPage, lastPage).map((item, index) =>
            item === 'ellipsis' ? (
              <PaginationEllipsis
                className="size-8 @xl/section:size-9"
                key={index}
              />
            ) : (
              <PaginationItem
                className="size-8 @xl/section:size-9"
                key={index}
                page={item}
                isActive={item === currentPage}
                onClick={() => goToPage(item)}
              />
            ),
          )}
          <PaginationNext
            disabled={currentPage >= lastPage}
            onClick={() => goToPage(currentPage + 1)}
          />
        </PaginationContent>
      </Pagination>
    </div>
  );
}
