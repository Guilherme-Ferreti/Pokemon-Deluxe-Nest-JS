import { IconSparkles } from '@tabler/icons-react';
import { useState } from 'react';
import { AppChoiceCard } from '@/shared/components/form/AppChoiceCard';
import { EvolutionRequirementText } from '@/shared/components/game/EvolutionRequirementText';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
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
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { useEvolvePokemon } from '../../hooks/useEvolvePokemon';
import { TOWER_RUN_REASON, TRADE_HOLD_REASON } from '../../lib/blocked-reasons';
import type { PokemonDetails } from '../../types/pokemon-details';
import { PokemonBlockedButton } from './PokemonBlockedButton';
import { PokemonEvolveConfirmation } from './PokemonEvolveConfirmation';

type PokemonEvolveDialogProps = {
  pokemon: PokemonDetails;
};

export function PokemonEvolveDialog({ pokemon }: PokemonEvolveDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [isConfirming, setIsConfirming] = useState(false);

  const [selectedOptionId, setSelectedOptionId] = useState<string>();

  const allowedOptions = pokemon.evolutionOptions.filter(
    ({ isAllowed }) => isAllowed,
  );

  const canEvolve = allowedOptions.length > 0;

  const selectedOption = allowedOptions.find(
    ({ id }) => id === selectedOptionId,
  );

  function getBlockedReason() {
    if (pokemon.isOnTradeHold) return TRADE_HOLD_REASON;
    if (pokemon.isInTowerRun) return TOWER_RUN_REASON;

    return pokemon.evolutionOptions.length === 0
      ? 'This Pokémon cannot evolve any further'
      : null;
  }

  const blockedReason = getBlockedReason();

  const evolve = useEvolvePokemon(pokemon, {
    onSuccess: () => setIsOpen(false),
  });

  function resetDialog() {
    setIsConfirming(false);
    setSelectedOptionId(allowedOptions[0]?.id);
  }

  return blockedReason ? (
    <PokemonBlockedButton
      data-test="pokemon-evolve-dialog__open-button"
      reason={blockedReason}
    >
      <IconSparkles /> Evolve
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
          data-test="pokemon-evolve-dialog__open-button"
          variant={canEvolve ? 'default' : 'outline'}
        >
          <IconSparkles /> Evolve
        </Button>
      </DialogTrigger>
      <DialogContent
        className="flex max-h-[85dvh] flex-col"
        data-test="pokemon-evolve-dialog"
      >
        {isConfirming && selectedOption ? (
          <PokemonEvolveConfirmation
            pokemon={pokemon}
            option={selectedOption}
            loading={evolve.isRunning}
            onBack={() => setIsConfirming(false)}
            onEvolve={() => evolve.run(selectedOption)}
          />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-4">
            <DialogHeader>
              <DialogTitle>Evolve {pokemon.name}</DialogTitle>
              <DialogDescription>
                {canEvolve ? (
                  <>Choose an evolution.</>
                ) : (
                  <>{pokemon.name} can't evolve yet.</>
                )}
              </DialogDescription>
            </DialogHeader>
            <RadioGroup
              className="-mx-1 min-h-0 flex-1 scrollbar-thin gap-2 overflow-y-auto px-1 py-1"
              value={selectedOptionId}
              onValueChange={setSelectedOptionId}
              aria-label="Evolutions"
              data-test="pokemon-evolve-dialog__option-list"
            >
              {pokemon.evolutionOptions.map((option) => (
                <AppChoiceCard
                  key={option.id}
                  data-test={`pokemon-evolve-dialog__option-${option.id}-radio`}
                  value={option.id}
                  disabled={!option.isAllowed}
                >
                  <SpeciesPortrait
                    className="size-10"
                    url={option.portrait}
                    name={option.name}
                  />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-sm font-medium">{option.name}</span>
                    <span
                      className="text-xs text-muted-foreground"
                      data-test={`pokemon-evolve-dialog__option-${option.id}-requirement-text`}
                    >
                      Evolves{' '}
                      <EvolutionRequirementText
                        minLevel={option.minLevel}
                        evolutionItem={option.evolutionItem}
                        gender={option.gender}
                      />
                    </span>
                  </span>
                </AppChoiceCard>
              ))}
            </RadioGroup>
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                >
                  Cancel
                </Button>
              </DialogClose>
              {canEvolve && (
                <Button
                  type="button"
                  data-test="pokemon-evolve-dialog__continue-button"
                  disabled={!selectedOption}
                  onClick={() => setIsConfirming(true)}
                >
                  Continue
                </Button>
              )}
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
