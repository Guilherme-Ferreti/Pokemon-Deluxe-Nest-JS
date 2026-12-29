import { IconArrowNarrowRight } from '@tabler/icons-react';
import { Button } from '@/shared/components/ui/button';
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import type { BoostResult } from '../../types/pokemon-details';

type PokemonBoostResultProps = {
  result: BoostResult;
  stonesLeft: number;
  canUseMore: boolean;
  onUseMore: () => void;
};

const pluralizeStones = (count: number) =>
  `${count} ${count === 1 ? 'stone' : 'stones'}`;

export function PokemonBoostResult({
  result,
  stonesLeft,
  canUseMore,
  onUseMore,
}: PokemonBoostResultProps) {
  return (
    <div
      className="flex flex-col items-center gap-4 text-center"
      data-test="pokemon-boost-result"
    >
      <DialogHeader className="items-center text-center sm:text-center">
        <DialogTitle className="tabular-nums">Boost Results</DialogTitle>
        <DialogDescription className="sr-only">
          The result of using boost stones.
        </DialogDescription>
      </DialogHeader>
      <span
        className="flex items-center justify-center gap-6 text-xl font-bold tabular-nums"
        data-test="pokemon-boost-result__new-boost-indicator"
      >
        <span>+{result.boostBefore}</span>
        <IconArrowNarrowRight />
        <span>+{result.boostAfter}</span>
      </span>
      <p
        className="text-sm text-muted-foreground"
        data-test="pokemon-boost-result__summary-text"
      >
        Used {pluralizeStones(result.stonesUsed)}: {result.successes} worked,{' '}
        {result.failures} failed. {pluralizeStones(stonesLeft)} left.
      </p>
      <DialogFooter className="w-full sm:justify-center">
        {canUseMore && (
          <Button
            type="button"
            variant="outline"
            data-test="pokemon-boost-result__use-more-button"
            onClick={() => onUseMore()}
          >
            Use more
          </Button>
        )}
        <DialogClose asChild>
          <Button
            type="button"
            data-test="pokemon-boost-result__done-button"
          >
            Done
          </Button>
        </DialogClose>
      </DialogFooter>
    </div>
  );
}
