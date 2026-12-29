import type { ComponentProps } from 'react';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import type { Gym } from '../../types/gym';
import { GymBadge } from './GymBadge';

type GymBadgeTileProps = ComponentProps<'button'> & {
  gym: Gym;
};

export function GymBadgeTile({ gym, ...props }: GymBadgeTileProps) {
  return (
    <button
      className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border bg-card px-2.5 pt-4 pb-3.5 text-center transition-colors duration-200 hover:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none"
      type="button"
      data-test={`gym-${gym.position}-badge-tile`}
      {...props}
    >
      <GymBadge isEarned={gym.isWon} />
      <span className="text-sm font-semibold">{gym.badgeName}</span>
      {gym.gymType ? <PokemonTypeBadges types={[gym.gymType]} /> : null}
      <span className="text-xs text-muted-foreground">
        {gym.name} {gym.isWon && <>· won</>}
      </span>
    </button>
  );
}
