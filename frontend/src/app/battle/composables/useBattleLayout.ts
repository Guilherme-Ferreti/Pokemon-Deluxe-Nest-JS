import { useElementSize } from '@vueuse/core';
import {
  computed,
  inject,
  provide,
  reactive,
  type InjectionKey,
  type Reactive,
  type ShallowRef,
} from 'vue';

const WIDE_LAYOUT_MIN_WIDTH_IN_REM = 64;

const layoutKey: InjectionKey<Reactive<{ isPhone: boolean }>> =
  Symbol('battle-layout');

/** Same breakpoint as the `@5xl` of the grid, which depends on its width. */
export function provideBattleLayout(
  grid: Readonly<ShallowRef<HTMLElement | null>>,
) {
  const size = reactive(useElementSize(grid));

  const layout = reactive({
    isPhone: computed(() => {
      const { fontSize } = getComputedStyle(document.documentElement);

      return (
        size.width > 0 &&
        size.width < WIDE_LAYOUT_MIN_WIDTH_IN_REM * parseFloat(fontSize)
      );
    }),
  });

  provide(layoutKey, layout);

  return layout;
}

export function useBattleLayout() {
  const layout = inject(layoutKey);

  if (!layout) throw new Error('The layout is provided by the battle board.');

  return layout;
}
