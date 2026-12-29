import { AppButton } from '@/shared/components/form/AppButton';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';
import type { Gym } from '../../types/gym';

type GymFewerPokemonDialogProps = {
  gym: Gym;
  chosenCount: number;
  loading: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function GymFewerPokemonDialog({
  gym,
  chosenCount,
  loading,
  open,
  onOpenChange,
  onConfirm,
}: GymFewerPokemonDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <AlertDialogContent data-test="gym-fewer-pokemon-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Challenge with {chosenCount} of {gym.team.length} Pokémon?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {gym.name} brings {gym.team.length} Pokémon. You can battle with
            fewer, but you'll be at a disadvantage.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Choose more</AlertDialogCancel>
          <AppButton
            type="button"
            data-test="gym-fewer-pokemon-dialog__challenge-button"
            loading={loading}
            onClick={() => onConfirm()}
          >
            Challenge anyway
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
