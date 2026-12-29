import { useState } from 'react';
import { toast } from 'sonner';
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
import { regionLabels, type Region } from '@/shared/lib/labels';
import type { useEliteFourRun } from '../hooks/useEliteFourRun';

type EliteFourQuitDialogProps = {
  run: ReturnType<typeof useEliteFourRun>;
  region: Region;
  firstMemberName: string;
  disabled?: boolean;
  onQuit: () => void;
};

export function EliteFourQuitDialog({
  run,
  region,
  firstMemberName,
  disabled,
  onQuit,
}: EliteFourQuitDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  async function quit() {
    const hasQuit = await run.quit();

    setIsOpen(false);

    if (!hasQuit) return;

    toast.success('Elite Four quit', {
      description: `Your ${regionLabels[region]} Elite Four run is over. Next time you start again from ${firstMemberName}.`,
    });
    onQuit();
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
          data-test="elite-four-quit-dialog__open-button"
          disabled={disabled || !!run.running}
        >
          Quit the Elite Four
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-test="elite-four-quit-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Quit the {regionLabels[region]} Elite Four?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Your run ends here. Next time you start again from {firstMemberName}
            .
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={!!run.running}>
            Keep going
          </AlertDialogCancel>
          <AppButton
            type="button"
            variant="destructive"
            data-test="elite-four-quit-dialog__quit-button"
            loading={run.running === 'quit'}
            onClick={quit}
          >
            Quit
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
