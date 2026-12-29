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

type PartyRemoveDialogProps = {
  pokemonName: string;
  loading: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function PartyRemoveDialog({
  pokemonName,
  loading,
  open,
  onOpenChange,
  onConfirm,
}: PartyRemoveDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <AlertDialogContent data-test="party-remove-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Remove {pokemonName} from your party?
          </AlertDialogTitle>
          <AlertDialogDescription>
            It goes to your Box. You can add it back any time.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>
            Keep in party
          </AlertDialogCancel>
          <AppButton
            type="button"
            data-test="party-remove-dialog__remove-button"
            loading={loading}
            onClick={() => onConfirm()}
          >
            Remove
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
