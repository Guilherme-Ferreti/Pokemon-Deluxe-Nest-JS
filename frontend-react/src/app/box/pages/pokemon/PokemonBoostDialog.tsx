import { IconArrowUp } from '@tabler/icons-react';
import { useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import { AppChoiceCard } from '@/shared/components/form/AppChoiceCard';
import { AppQuantityInput } from '@/shared/components/form/AppQuantityInput';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { FieldLegend, FieldSet } from '@/shared/components/ui/field';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { useBoostPokemon } from '../../hooks/useBoostPokemon';
import { TRADE_HOLD_REASON } from '../../lib/blocked-reasons';
import type { BoostResult, PokemonDetails } from '../../types/pokemon-details';
import { PokemonBlockedButton } from './PokemonBlockedButton';
import { PokemonBoostResult } from './PokemonBoostResult';

type PokemonBoostDialogProps = {
  pokemon: PokemonDetails;
};

type Mode = 'count' | 'target';

const DEFAULT_STONE_COUNT = 20;

const DEFAULT_BOOST_STEP = 10;

export function PokemonBoostDialog({ pokemon }: PokemonBoostDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [mode, setMode] = useState<Mode>('count');

  const [stoneCount, setStoneCount] = useState(1);

  const [targetBoost, setTargetBoost] = useState(1);

  const [boostResult, setBoostResult] = useState<BoostResult>();

  const isAtMaxBoost = pokemon.boost >= pokemon.boostStones.maxBoost;

  const canUseStones = pokemon.boostStones.quantity > 0 && !isAtMaxBoost;

  function getBlockedReason() {
    if (pokemon.isOnTradeHold) return TRADE_HOLD_REASON;

    return isAtMaxBoost ? 'This Pokémon is at maximum boost level' : null;
  }

  const blockedReason = getBlockedReason();

  const boost = useBoostPokemon(pokemon, {
    onSuccess: (result) => setBoostResult(result),
  });

  function useStones() {
    return boost.run(
      mode === 'count'
        ? { maxStones: stoneCount }
        : {
            maxStones: pokemon.boostStones.quantity,
            targetBoost: targetBoost,
          },
    );
  }

  function resetDialog() {
    const { boost: currentBoost, boostStones } = pokemon;

    setBoostResult(undefined);
    setMode('count');
    setStoneCount(
      Math.max(1, Math.min(DEFAULT_STONE_COUNT, boostStones.quantity)),
    );
    setTargetBoost(
      Math.min(currentBoost + DEFAULT_BOOST_STEP, boostStones.maxBoost),
    );
  }

  return blockedReason && !isOpen ? (
    <PokemonBlockedButton
      data-test="pokemon-boost-dialog__open-button"
      reason={blockedReason}
    >
      <IconArrowUp /> Boost
    </PokemonBlockedButton>
  ) : (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);

        if (open) resetDialog();
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          data-test="pokemon-boost-dialog__open-button"
        >
          <IconArrowUp /> Boost
        </Button>
      </DialogTrigger>
      <DialogContent data-test="pokemon-boost-dialog">
        {boostResult ? (
          <PokemonBoostResult
            result={boostResult}
            stonesLeft={pokemon.boostStones.quantity}
            canUseMore={canUseStones}
            onUseMore={resetDialog}
          />
        ) : (
          <div className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>Use boost stones</DialogTitle>
              <DialogDescription>
                Each stone that works adds +1 boost. Failed stones are used up.
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center justify-center gap-6">
              <span className="flex flex-col">
                <span className="text-xs text-muted-foreground">Boost now</span>
                <span
                  className="text-center text-2xl font-bold tabular-nums"
                  data-test="pokemon-boost-dialog__boost-indicator"
                >
                  +{pokemon.boost}
                </span>
              </span>
              <span className="flex flex-col">
                <span className="text-xs text-muted-foreground">You own</span>
                <span
                  className="text-center text-2xl font-bold tabular-nums"
                  data-test="pokemon-boost-dialog__owned-indicator"
                >
                  {pokemon.boostStones.quantity}
                </span>
              </span>
              {pokemon.boostStones.failureChance !== null && (
                <span className="flex flex-col">
                  <span className="text-xs text-muted-foreground">
                    Failure chance
                  </span>
                  <span
                    className="text-center text-2xl font-bold tabular-nums"
                    data-test="pokemon-boost-dialog__failure-indicator"
                  >
                    {pokemon.boostStones.failureChance}%
                  </span>
                </span>
              )}
            </div>
            {pokemon.boostStones.quantity === 0 && (
              <p
                className="text-sm text-muted-foreground"
                data-test="pokemon-boost-dialog__no-stones-text"
              >
                You don't own any boost stones. Buy them in the shop.
              </p>
            )}
            {canUseStones && (
              <FieldSet>
                <FieldLegend variant="label">How many</FieldLegend>
                <RadioGroup
                  className="gap-2"
                  value={mode}
                  onValueChange={(value) => setMode(value as Mode)}
                >
                  <AppChoiceCard
                    data-test="pokemon-boost-dialog__count-mode-radio"
                    value="count"
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      Use up to{' '}
                      <AppQuantityInput
                        value={stoneCount}
                        onValueChange={setStoneCount}
                        label="Stones"
                        data-test="pokemon-boost-dialog__stone-count-input"
                        max={pokemon.boostStones.quantity}
                        onFocus={() => setMode('count')}
                      />{' '}
                      stones
                    </span>
                  </AppChoiceCard>
                  <AppChoiceCard
                    data-test="pokemon-boost-dialog__target-mode-radio"
                    value="target"
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      Use until +{' '}
                      <AppQuantityInput
                        value={targetBoost}
                        onValueChange={setTargetBoost}
                        label="Target boost"
                        data-test="pokemon-boost-dialog__target-boost-input"
                        min={pokemon.boost + 1}
                        max={pokemon.boostStones.maxBoost}
                        onFocus={() => setMode('target')}
                      />{' '}
                      boost
                    </span>
                  </AppChoiceCard>
                </RadioGroup>
              </FieldSet>
            )}
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                >
                  Cancel
                </Button>
              </DialogClose>
              <AppButton
                type="button"
                data-test="pokemon-boost-dialog__submit-button"
                disabled={!canUseStones}
                loading={boost.isRunning}
                onClick={useStones}
              >
                Use stones
              </AppButton>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
