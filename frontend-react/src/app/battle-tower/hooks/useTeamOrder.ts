import { useState } from 'react';

export function useTeamOrder<T>(team: T[], onReorder: (team: T[]) => unknown) {
  const [draggedIndex, setDraggedIndex] = useState<number>();

  function move(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;

    const reordered = [...team];

    reordered.splice(toIndex, 0, ...reordered.splice(fromIndex, 1));
    onReorder(reordered);
  }

  function dropOn(index: number) {
    if (draggedIndex !== undefined) move(draggedIndex, index);

    setDraggedIndex(undefined);
  }

  return { draggedIndex, setDraggedIndex, move, dropOn };
}
