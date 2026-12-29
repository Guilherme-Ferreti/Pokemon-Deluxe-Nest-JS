import { useLayoutEffect, useState, type RefObject } from 'react';
import { createRequiredContext } from '@/shared/lib/required-context';

const WIDE_LAYOUT_MIN_WIDTH_IN_REM = 64;

type BattleLayout = { isPhone: boolean };

export const [BattleLayoutContext, useBattleLayout] =
  createRequiredContext<BattleLayout>(
    'The layout is provided by the battle board.',
  );

/** Same breakpoint as the `@5xl` of the grid, which depends on its width. */
export function useMeasuredBattleLayout(
  grid: RefObject<HTMLElement | null>,
): BattleLayout {
  const [isPhone, setIsPhone] = useState(false);

  useLayoutEffect(() => {
    if (!grid.current) return;

    const observer = new ResizeObserver(([entry]) => {
      const { fontSize } = getComputedStyle(document.documentElement);
      const width = entry?.contentRect.width ?? 0;

      setIsPhone(
        width > 0 &&
          width < WIDE_LAYOUT_MIN_WIDTH_IN_REM * parseFloat(fontSize),
      );
    });

    observer.observe(grid.current);

    return () => observer.disconnect();
  }, [grid]);

  return { isPhone };
}
