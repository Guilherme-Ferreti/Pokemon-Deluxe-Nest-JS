const ELLIPSIS = 'ellipsis';

/** The page plus its neighbours, both edges and an ellipsis on each side. */
const MAX_ITEMS = 7;

const range = (first: number, last: number) =>
  Array.from({ length: last - first + 1 }, (_, index) => first + index);

/** The links to show, always as many, so they don't move between pages. */
export function paginationItems(
  page: number,
  lastPage: number,
): (number | typeof ELLIPSIS)[] {
  if (lastPage <= MAX_ITEMS) return range(1, lastPage);

  const edgeLength = MAX_ITEMS - 2;

  if (page < edgeLength) return [...range(1, edgeLength), ELLIPSIS, lastPage];

  if (page > lastPage - edgeLength + 1) {
    return [1, ELLIPSIS, ...range(lastPage - edgeLength + 1, lastPage)];
  }

  return [1, ELLIPSIS, page - 1, page, page + 1, ELLIPSIS, lastPage];
}
