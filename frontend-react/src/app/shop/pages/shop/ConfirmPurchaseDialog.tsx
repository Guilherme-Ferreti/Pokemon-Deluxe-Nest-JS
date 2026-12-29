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
import { formatMoney } from '@/shared/lib/utils';

type ConfirmPurchaseDialogProps = {
  itemName: string;
  quantity: number;
  totalPrice: number;
  moneyLeft: number;
  loading: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function ConfirmPurchaseDialog({
  itemName,
  quantity,
  totalPrice,
  moneyLeft,
  loading,
  open,
  onOpenChange,
  onConfirm,
}: ConfirmPurchaseDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <AlertDialogContent data-test="confirm-purchase-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Buy {quantity}x {itemName} for {formatMoney(totalPrice)}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            You'll have {formatMoney(moneyLeft)} left.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Not now</AlertDialogCancel>
          <AppButton
            type="button"
            data-test="confirm-purchase-dialog__confirm-button"
            loading={loading}
            onClick={() => onConfirm()}
          >
            Buy
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
