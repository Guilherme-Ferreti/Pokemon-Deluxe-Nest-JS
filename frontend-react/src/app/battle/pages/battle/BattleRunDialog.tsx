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
import { formatNumber } from '@/shared/lib/utils';
import { useBattleActions } from '../../hooks/useBattleActions';
import type { Battle } from '../../types/battle';

type BattleRunDialogProps = {
  battle: Battle;
};

function forfeitDescription({ gym, eliteFourRun, towerRun }: Battle) {
  if (towerRun) {
    return 'Forfeiting counts as a loss and ends your Tower run. Your saved XP and Battle Points are paid out.';
  }

  if (eliteFourRun) {
    return `Forfeiting counts as a loss and ends your Elite Four run. Next time you start again from ${eliteFourRun.steps[0]?.name}.`;
  }

  return gym
    ? 'Forfeiting counts as a loss: no money and no badge, but your Pokémon keep the XP for opponents they knocked out.'
    : 'Forfeiting counts as a loss: no money, but your Pokémon keep the XP for opponents they knocked out.';
}

export function BattleRunDialog({ battle }: BattleRunDialogProps) {
  const actions = useBattleActions();

  function getWording() {
    const { trainer, towerRun, opponent } = battle;

    if (trainer) {
      return {
        action: 'Forfeit',
        title: towerRun
          ? `Forfeit floor ${formatNumber(towerRun.floor)}?`
          : `Forfeit against ${trainer.shortName}?`,
        description: forfeitDescription(battle),
      };
    }

    return {
      action: 'Run',
      title: `Run from the wild ${opponent.name}?`,
      description:
        "You won't get anything for this battle. Your Pokémon are healed either way.",
    };
  }

  const wording = getWording();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
          type="button"
          variant="outline"
          data-test="battle-run-dialog__open-button"
          disabled={!!actions.running}
        >
          {wording.action}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-test="battle-run-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>{wording.title}</AlertDialogTitle>
          <AlertDialogDescription>{wording.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={!!actions.running}>
            Keep fighting
          </AlertDialogCancel>
          <AppButton
            type="button"
            variant="destructive"
            data-test="battle-run-dialog__run-button"
            loading={!!actions.running}
            onClick={actions.forfeit}
          >
            {wording.action}
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
