import type { ComponentProps } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import { useTrainerChallenge } from '../../hooks/useTrainerChallenge';

type TrainerChallengeButtonProps = ComponentProps<typeof AppButton> & {
  trainerId: string;
};

export function TrainerChallengeButton({
  trainerId,
  ...props
}: TrainerChallengeButtonProps) {
  const challenge = useTrainerChallenge();

  return (
    <AppButton
      type="button"
      loading={challenge.challengedId === trainerId}
      disabled={challenge.isBlocked}
      onClick={() => challenge.start(trainerId)}
      {...props}
    >
      Battle
    </AppButton>
  );
}
