import { IconAlertTriangle } from '@tabler/icons-react';
import { useId, useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/components/ui/alert-dialog';
import { Button } from '@/shared/components/ui/button';
import { Field, FieldLabel } from '@/shared/components/ui/field';
import { Input } from '@/shared/components/ui/input';
import { cn } from '@/shared/lib/utils';
import { useReleasePokemon } from '../../hooks/useReleasePokemon';
import { TOWER_RUN_REASON, TRADE_HOLD_REASON } from '../../lib/blocked-reasons';
import type { PokemonDetails } from '../../types/pokemon-details';
import { PokemonBlockedButton } from './PokemonBlockedButton';

type PokemonReleaseDialogProps = {
  pokemon: PokemonDetails;
  className?: string;
};

export function PokemonReleaseDialog({
  pokemon,
  className,
}: PokemonReleaseDialogProps) {
  const releasing = useReleasePokemon();

  const [isOpen, setIsOpen] = useState(false);

  const [confirmedName, setConfirmedName] = useState('');

  const confirmNameInputId = useId();

  const isNameConfirmed = confirmedName.trim() === pokemon.name;

  function getBlockedReason() {
    if (pokemon.isOnTradeHold) return TRADE_HOLD_REASON;
    if (pokemon.isInTowerRun) return TOWER_RUN_REASON;

    return pokemon.isLocked ? 'Unlock it first' : null;
  }

  const blockedReason = getBlockedReason();

  function getWarning() {
    const { isShiny, boost } = pokemon;

    const traits = [
      isShiny ? 'is shiny' : null,
      boost > 0 ? `has +${boost} boost` : null,
    ].filter((trait) => trait !== null);

    if (traits.length === 0) return null;

    const lostStones =
      boost > 0 ? ' The boost stones used on it are lost too.' : '';

    return `This Pokémon ${traits.join(' and ')}.${lostStones}`;
  }

  const warning = getWarning();

  return blockedReason ? (
    <PokemonBlockedButton
      className={className}
      data-test="pokemon-release-dialog__open-button"
      reason={blockedReason}
    >
      <span className="text-destructive">Release</span>
    </PokemonBlockedButton>
  ) : (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);

        if (open) setConfirmedName('');
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          className={cn(
            'border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive dark:border-destructive/60',
            className,
          )}
          type="button"
          variant="outline"
          data-test="pokemon-release-dialog__open-button"
        >
          Release
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-test="pokemon-release-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>Release {pokemon.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            It leaves for good and you get nothing back.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {warning ? (
          <Alert
            className="border-destructive/50 bg-destructive/10 dark:border-destructive/60 dark:bg-destructive/20"
            variant="destructive"
            data-test="pokemon-release-dialog__warning-text"
          >
            <IconAlertTriangle />
            <AlertDescription>{warning}</AlertDescription>
          </Alert>
        ) : null}
        <Field>
          <FieldLabel htmlFor={confirmNameInputId}>
            <span>
              Type <strong>{pokemon.name}</strong> to confirm
            </span>
          </FieldLabel>
          <Input
            id={confirmNameInputId}
            value={confirmedName}
            onChange={(event) => setConfirmedName(event.target.value)}
            type="text"
            autoComplete="off"
            data-test="pokemon-release-dialog__confirm-name-input"
          />
        </Field>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={releasing.isReleasing}>
            Keep it
          </AlertDialogCancel>
          <AppButton
            type="button"
            variant="destructive"
            data-test="pokemon-release-dialog__release-button"
            disabled={!isNameConfirmed}
            loading={releasing.isReleasing}
            onClick={() => releasing.release(pokemon)}
          >
            Release
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
