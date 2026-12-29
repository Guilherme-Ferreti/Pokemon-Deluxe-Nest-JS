import { useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import { AppChoiceCard } from '@/shared/components/form/AppChoiceCard';
import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { Badge } from '@/shared/components/ui/badge';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { formatMultiplier } from '@/shared/lib/stats';
import { useBattleActions } from '../../hooks/useBattleActions';
import type { BattlePokeball } from '../../types/battle';

type BallPickerListProps = {
  pokeballs: BattlePokeball[];
  onThrown: () => void;
};

export function BallPickerList({ pokeballs, onThrown }: BallPickerListProps) {
  const actions = useBattleActions();

  const [pokeballId, setPokeballId] = useState(pokeballs[0]?.id ?? '');

  async function throwBall() {
    if (await actions.throwBall(pokeballId)) onThrown();
  }

  return pokeballs.length === 0 ? (
    <p
      className="rounded-lg bg-muted p-3 text-sm text-muted-foreground"
      data-test="ball-picker-list__empty-state"
    >
      You have no balls left.
    </p>
  ) : (
    <div
      className="flex flex-col gap-4"
      data-test="ball-picker-list"
    >
      <RadioGroup
        className="-m-1 max-h-80 scrollbar-thin gap-2 overflow-y-auto overscroll-contain p-1"
        value={pokeballId}
        onValueChange={setPokeballId}
        aria-label="Choose a ball"
        disabled={!!actions.running}
      >
        {pokeballs.map((pokeball) => (
          <AppChoiceCard
            key={pokeball.id}
            data-test={`ball-picker-list__ball-${pokeball.slug}-radio`}
            value={pokeball.id}
          >
            <ItemSprite
              className="shrink-0"
              name={pokeball.name}
              url={pokeball.sprite}
            />
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-sm font-medium">
              {pokeball.name}{' '}
              {pokeball.isBoosted && (
                <Badge
                  className="border-green-600/40 bg-green-50 text-green-700 dark:border-green-400/40 dark:bg-green-950 dark:text-green-400"
                  variant="outline"
                >
                  Boosted
                </Badge>
              )}
            </span>
            <strong className="text-sm tabular-nums">
              <span className="sr-only">Catch rate</span>{' '}
              {formatMultiplier(pokeball.multiplier)}
            </strong>
            <span className="w-20 text-right text-xs text-muted-foreground tabular-nums">
              {pokeball.quantity} left
            </span>
          </AppChoiceCard>
        ))}
      </RadioGroup>
      <AppButton
        className="self-end"
        type="button"
        data-test="ball-picker-list__throw-button"
        loading={!!actions.running}
        onClick={throwBall}
      >
        Throw ball
      </AppButton>
    </div>
  );
}
