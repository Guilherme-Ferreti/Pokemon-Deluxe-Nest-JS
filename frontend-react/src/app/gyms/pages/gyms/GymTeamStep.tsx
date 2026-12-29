import { useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import { Button } from '@/shared/components/ui/button';
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useGymActions } from '../../hooks/useGymActions';
import type { Gym } from '../../types/gym';
import { GymFewerPokemonDialog } from './GymFewerPokemonDialog';
import { GymTeamPicker } from './GymTeamPicker';

type GymTeamStepProps = {
  gym: Gym;
  value: string[];
  onValueChange: (value: string[]) => void;
  onBack: () => void;
};

export function GymTeamStep({
  gym,
  value,
  onValueChange,
  onBack,
}: GymTeamStepProps) {
  const actions = useGymActions();

  const [isFewerPokemonDialogOpen, setIsFewerPokemonDialogOpen] =
    useState(false);

  function challengeOrConfirm() {
    if (value.length < gym.team.length) {
      setIsFewerPokemonDialogOpen(true);
    } else {
      void challenge();
    }
  }

  async function challenge() {
    await actions.challenge(gym.id, value);

    setIsFewerPokemonDialogOpen(false);
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Choose up to {gym.team.length} Pokémon</DialogTitle>
        <DialogDescription>
          {actions.party.length < gym.team.length ? (
            <>
              You have {actions.party.length} Pokémon; {gym.name} brings{' '}
              {gym.team.length}. You can still challenge with fewer. Pick them
              in the order they'll be sent out.
            </>
          ) : (
            <>
              Pick in the order they'll be sent out. {gym.name} brings{' '}
              {gym.team.length}, so you can bring up to {gym.team.length}.
            </>
          )}
        </DialogDescription>
      </DialogHeader>
      <GymTeamPicker
        value={value}
        onValueChange={onValueChange}
        party={actions.party}
        maxSize={gym.team.length}
      />
      <DialogFooter className="items-center sm:justify-between">
        <span
          className="text-sm text-muted-foreground tabular-nums"
          data-test="gym-challenge-dialog__chosen-count-indicator"
        >
          {value.length} / {gym.team.length} chosen
        </span>
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onBack()}
          >
            Back
          </Button>
          <AppButton
            type="button"
            data-test="gym-challenge-dialog__challenge-button"
            loading={actions.isChallenging}
            disabled={value.length === 0 || actions.isBattleOngoing}
            onClick={challengeOrConfirm}
          >
            Challenge
          </AppButton>
        </div>
      </DialogFooter>
      <GymFewerPokemonDialog
        open={isFewerPokemonDialogOpen}
        onOpenChange={setIsFewerPokemonDialogOpen}
        gym={gym}
        chosenCount={value.length}
        loading={actions.isChallenging}
        onConfirm={challenge}
      />
    </>
  );
}
