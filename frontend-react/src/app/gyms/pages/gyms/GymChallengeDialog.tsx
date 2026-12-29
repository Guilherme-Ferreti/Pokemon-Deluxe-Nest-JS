import { useState } from 'react';
import { Dialog, DialogScrollContent } from '@/shared/components/ui/dialog';
import type { Gym } from '../../types/gym';
import { GymDetailsStep } from './GymDetailsStep';
import { GymTeamStep } from './GymTeamStep';

type GymChallengeDialogProps = {
  gym: Gym;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function GymChallengeDialog({
  gym,
  open,
  onOpenChange,
}: GymChallengeDialogProps) {
  const [step, setStep] = useState<'details' | 'team'>('details');

  const [pokemonIds, setPokemonIds] = useState<string[]>([]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogScrollContent
        className="sm:max-w-xl"
        data-test="gym-challenge-dialog"
      >
        {step === 'details' ? (
          <GymDetailsStep
            gym={gym}
            onChallenge={() => setStep('team')}
          />
        ) : (
          <GymTeamStep
            value={pokemonIds}
            onValueChange={setPokemonIds}
            gym={gym}
            onBack={() => setStep('details')}
          />
        )}
      </DialogScrollContent>
    </Dialog>
  );
}
