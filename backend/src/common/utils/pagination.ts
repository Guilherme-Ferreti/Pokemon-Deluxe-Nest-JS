export interface Paginated<T> {
  currentPage: number;
  lastPage: number;
  perPage: number;
  from: number | null;
  to: number | null;
  total: number;
  data: T[];
}

export function paginationOffset({
  page,
  perPage,
}: {
  page: number;
  perPage: number;
}): number {
  return (page - 1) * perPage;
}

export function buildPaginationData<T>({
  page,
  perPage,
  total,
  rows,
}: {
  page: number;
  perPage: number;
  total: number;
  rows: T[];
}): Paginated<T> {
  const offset = (page - 1) * perPage;
  const isEmpty = rows.length === 0;

  return {
    currentPage: page,
    lastPage: Math.max(1, Math.ceil(total / perPage)),
    perPage,
    from: isEmpty ? null : offset + 1,
    to: isEmpty ? null : offset + rows.length,
    total,
    data: rows,
  };
}
