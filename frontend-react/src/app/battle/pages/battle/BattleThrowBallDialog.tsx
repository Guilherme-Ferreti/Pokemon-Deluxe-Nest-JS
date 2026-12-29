import { IconPokeball } from '@tabler/icons-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogScrollContent,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { useBattleActions } from '../../hooks/useBattleActions';
import type { Battle } from '../../types/battle';
import { BallPickerList } from './BallPickerList';

type BattleThrowBallDialogProps = {
  battle: Battle;
};

export function BattleThrowBallDialog({ battle }: BattleThrowBallDialogProps) {
  const actions = useBattleActions();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          data-test="battle-throw-ball-dialog__open-button"
          disabled={battle.isAwaitingSendOut || !!actions.running}
        >
          <IconPokeball className="size-5" /> Throw ball
        </Button>
      </DialogTrigger>
      <DialogScrollContent
        className="sm:max-w-md"
        data-test="battle-throw-ball-dialog"
      >
        <DialogHeader>
          <DialogTitle>Throw a ball</DialogTitle>
          <DialogDescription>
            A throw uses your turn, so the wild {battle.opponent.name} still
            attacks if it breaks free.
          </DialogDescription>
        </DialogHeader>
        <BallPickerList
          pokeballs={battle.pokeballs}
          onThrown={() => setIsOpen(false)}
        />
      </DialogScrollContent>
    </Dialog>
  );
}
