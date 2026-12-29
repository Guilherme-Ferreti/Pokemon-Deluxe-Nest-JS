import { useState, type ComponentProps } from 'react';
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
import { formatNumber } from '@/shared/lib/utils';
import { useMissionActions } from '../../hooks/useMissionActions';
import type { Mission } from '../../types/missions';

type MissionClaimButtonProps = ComponentProps<typeof AppButton> & {
  mission: Mission;
  maxStack: number;
};

export function MissionClaimButton({
  mission,
  maxStack,
  ...props
}: MissionClaimButtonProps) {
  const actions = useMissionActions();

  const [isOverflowDialogOpen, setIsOverflowDialogOpen] = useState(false);

  async function claim() {
    if (mission.overflowingItems.length > 0) {
      setIsOverflowDialogOpen(true);
    } else {
      await actions.claim(mission);
    }
  }

  async function claimAnyway() {
    await actions.claim(mission, true);

    setIsOverflowDialogOpen(false);
  }

  return (
    <>
      <AppButton
        {...props}
        type="button"
        loading={actions.busyId === mission.id}
        disabled={!!actions.busyId}
        onClick={claim}
      >
        Claim
      </AppButton>
      <AlertDialog
        open={isOverflowDialogOpen}
        onOpenChange={setIsOverflowDialogOpen}
      >
        <AlertDialogContent data-test="mission-overflow-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Some of this reward won't fit</AlertDialogTitle>
            <AlertDialogDescription>
              You can hold up to {formatNumber(maxStack)} of each item.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ul className="flex flex-col gap-1.5 rounded-lg border p-3 text-sm">
            {mission.overflowingItems.map((item) => (
              <li
                className="flex justify-between gap-4"
                key={item}
              >
                <span>{item}</span>
                <span className="text-muted-foreground">won't fit</span>
              </li>
            ))}
          </ul>
          <p className="text-sm">
            Claim anyway and lose what doesn't fit, or use some items first.
          </p>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={!!actions.busyId}>
              Not now
            </AlertDialogCancel>
            <AppButton
              type="button"
              data-test="mission-overflow-dialog__claim-anyway-button"
              loading={actions.busyId === mission.id}
              onClick={claimAnyway}
            >
              Claim anyway
            </AppButton>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
