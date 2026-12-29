import {
  IconChevronLeft,
  IconChevronRight,
  IconDots,
} from '@tabler/icons-react';
import type { ComponentProps } from 'react';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

export function Pagination({ className, ...props }: ComponentProps<'nav'>) {
  return (
    <nav
      aria-label="pagination"
      data-slot="pagination"
      className={cn('flex w-fit justify-center', className)}
      {...props}
    />
  );
}

export function PaginationContent({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      data-slot="pagination-content"
      className={cn('flex flex-row items-center gap-1', className)}
      {...props}
    />
  );
}

export function PaginationItem({
  isActive,
  page,
  size = 'icon',
  ...props
}: ComponentProps<typeof Button> & { isActive?: boolean; page: number }) {
  return (
    <Button
      type="button"
      data-slot="pagination-item"
      data-selected={isActive ? 'true' : undefined}
      aria-label={`Page ${page}`}
      aria-current={isActive ? 'page' : undefined}
      variant={isActive ? 'outline' : 'ghost'}
      size={size}
      {...props}
    >
      {page}
    </Button>
  );
}

export function PaginationPrevious({
  className,
  size = 'default',
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      data-slot="pagination-previous"
      aria-label="Previous Page"
      variant="ghost"
      size={size}
      className={cn('gap-1 px-2.5 sm:pr-2.5', className)}
      {...props}
    >
      <IconChevronLeft />
      <span className="hidden sm:block">Previous</span>
    </Button>
  );
}

export function PaginationNext({
  className,
  size = 'default',
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      data-slot="pagination-next"
      aria-label="Next Page"
      variant="ghost"
      size={size}
      className={cn('gap-1 px-2.5 sm:pr-2.5', className)}
      {...props}
    >
      <span className="hidden sm:block">Next</span>
      <IconChevronRight />
    </Button>
  );
}

export function PaginationEllipsis({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      data-slot="pagination-ellipsis"
      className={cn('flex size-9 items-center justify-center', className)}
      {...props}
    >
      <IconDots className="size-4" />
      <span className="sr-only">More pages</span>
    </div>
  );
}
