export type FilterOption<T extends string = string> = {
  label: string;
  value: T;
};

export type PaginatedList<T> = {
  currentPage: number;
  lastPage: number;
  perPage: number;
  from: number | null;
  to: number | null;
  total: number;
  data: T[];
};
