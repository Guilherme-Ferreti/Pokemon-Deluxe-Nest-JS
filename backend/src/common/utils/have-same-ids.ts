/** Whether both lists have the same ids, in any order. */
export function haveSameIds(ids: string[], otherIds: string[]) {
  const uniqueIds = new Set(ids);

  return (
    ids.length === otherIds.length && otherIds.every((id) => uniqueIds.has(id))
  );
}
