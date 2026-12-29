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
import { countOf, formatNumber } from '@/shared/lib/utils';
import { useTowerActions } from '../../hooks/useTowerActions';
import type { TowerActiveRun } from '../../types/tower';

type TowerQuitDialogProps = {
  run: TowerActiveRun;
};

export function TowerQuitDialog({ run }: TowerQuitDialogProps) {
  const actions = useTowerActions();

  const [isOpen, setIsOpen] = useState(false);

  async function quit() {
    await actions.quit();

    setIsOpen(false);
  }

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <AlertDialogTrigger asChild>
        <Button
          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
          type="button"
          variant="outline"
          data-test="tower-quit-dialog__open-button"
          disabled={run.isInBattle || !!actions.run.running}
        >
          Quit run
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-test="tower-quit-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>Quit this run?</AlertDialogTitle>
          <AlertDialogDescription>
            The run ends at floor {formatNumber(run.floor)}. You're paid{' '}
            {countOf(run.battlePointsEarned, 'Battle Point')} and the XP saved
            so far.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={!!actions.run.running}>
            Keep climbing
          </AlertDialogCancel>
          <AppButton
            type="button"
            variant="destructive"
            data-test="tower-quit-dialog__quit-button"
            loading={actions.run.running === 'quit'}
            onClick={quit}
          >
            Quit run
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
