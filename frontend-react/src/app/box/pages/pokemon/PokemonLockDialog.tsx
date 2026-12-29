import { IconLock, IconLockOpen } from '@tabler/icons-react';
import { useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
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
import { useLockPokemon } from '../../hooks/useLockPokemon';
import type { PokemonDetails } from '../../types/pokemon-details';

type PokemonLockDialogProps = {
  pokemon: PokemonDetails;
};

export function PokemonLockDialog({ pokemon }: PokemonLockDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const lock = useLockPokemon(pokemon, {
    onSuccess: () => setIsOpen(false),
  });

  return pokemon.isLocked ? (
    <AppButton
      type="button"
      variant="ghost"
      data-test="pokemon-lock-dialog__unlock-button"
      loading={lock.isRunning}
      onClick={() => lock.run(false)}
    >
      <IconLock /> Locked
    </AppButton>
  ) : (
    <AlertDialog
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          data-test="pokemon-lock-dialog__open-button"
        >
          <IconLockOpen /> Unlocked
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-test="pokemon-lock-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>Lock {pokemon.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            A locked Pokémon can't be released or traded until you unlock it.
            You can still battle with it, train it and use items on it.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={lock.isRunning}>
            Not now
          </AlertDialogCancel>
          <AppButton
            type="button"
            data-test="pokemon-lock-dialog__lock-button"
            loading={lock.isRunning}
            onClick={() => lock.run(true)}
          >
            Lock
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
