import { createRequiredContext } from '@/shared/lib/required-context';

type TrainerChallenge = {
  isBlocked: boolean;
  challengedId: string | undefined;
  start: (trainerId: string) => Promise<unknown>;
};

export const [TrainerChallengeContext, useTrainerChallenge] =
  createRequiredContext<TrainerChallenge>(
    'The trainers are loaded by their page.',
  );
