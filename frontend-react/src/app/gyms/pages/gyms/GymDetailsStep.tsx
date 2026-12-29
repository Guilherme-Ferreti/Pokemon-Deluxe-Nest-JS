import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { TrainerAvatar } from '@/shared/components/game/TrainerAvatar';
import { Button } from '@/shared/components/ui/button';
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { formatMoney } from '@/shared/lib/utils';
import { useGymActions } from '../../hooks/useGymActions';
import type { Gym } from '../../types/gym';

type GymDetailsStepProps = {
  gym: Gym;
  onChallenge: () => void;
};

export function GymDetailsStep({ gym, onChallenge }: GymDetailsStepProps) {
  const actions = useGymActions();

  return (
    <>
      <DialogHeader className="flex-row items-center gap-3 text-left">
        <TrainerAvatar
          name={gym.fullName}
          sprite={gym.sprite}
        />
        <div className="flex flex-col gap-1">
          <DialogTitle>{gym.fullName}</DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-1.5">
            {gym.badgeName}{' '}
            {gym.gymType ? <PokemonTypeBadges types={[gym.gymType]} /> : null}
          </DialogDescription>
        </div>
      </DialogHeader>
      <div className="flex flex-col gap-2">
        <strong className="text-sm">
          {gym.name}'s team · {gym.team.length} Pokémon
        </strong>
        <ul className="flex flex-wrap gap-3">
          {gym.team.map((member) => (
            <li
              className="flex flex-col items-center gap-1 rounded-lg border p-2 text-center text-xs"
              key={member.id}
            >
              <SpeciesPortrait
                className="size-10"
                url={member.portrait}
                name={member.name}
              />
              <span className="font-medium">{member.name}</span>
              <span className="text-muted-foreground tabular-nums">
                Lv {member.level}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p
        className="text-sm"
        data-test="gym-challenge-dialog__rule-indicator"
      >
        <strong>Rule:</strong> bring up to {gym.team.length} Pokémon from your
        party.{' '}
        <span className="text-muted-foreground tabular-nums">
          Win: {formatMoney(gym.payout)}
          {gym.isWon
            ? `. You already have the ${gym.badgeName}.`
            : ` and the ${gym.badgeName}.`}
        </span>
      </p>
      <DialogFooter>
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
          >
            Close
          </Button>
        </DialogClose>
        <Button
          type="button"
          data-test="gym-challenge-dialog__choose-team-button"
          disabled={actions.isBattleOngoing}
          onClick={() => onChallenge()}
        >
          Challenge
        </Button>
      </DialogFooter>
    </>
  );
}
