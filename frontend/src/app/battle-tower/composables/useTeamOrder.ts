import { reactive, ref } from 'vue';

export function useTeamOrder<T>(
  team: () => T[],
  onReorder: (team: T[]) => unknown,
) {
  const draggedIndex = ref<number>();

  function move(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;

    const reordered = [...team()];

    reordered.splice(toIndex, 0, ...reordered.splice(fromIndex, 1));
    onReorder(reordered);
  }

  function dropOn(index: number) {
    if (draggedIndex.value !== undefined) move(draggedIndex.value, index);

    draggedIndex.value = undefined;
  }

  return reactive({ draggedIndex, move, dropOn });
}
