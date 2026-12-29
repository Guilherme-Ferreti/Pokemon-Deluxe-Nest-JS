import { useState } from 'react';
import type { Gym } from '../../types/gym';
import { GymBadgeTile } from './GymBadgeTile';
import { GymChallengeDialog } from './GymChallengeDialog';

type GymBadgeCaseProps = {
  gyms: Gym[];
};

export function GymBadgeCase({ gyms }: GymBadgeCaseProps) {
  const [selectedGym, setSelectedGym] = useState<Gym>();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  function openGym(gym: Gym) {
    setSelectedGym(gym);
    setIsDialogOpen(true);
  }

  return (
    <>
      <div
        className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3"
        data-test="gym-badge-case"
      >
        {gyms.map((gym) => (
          <GymBadgeTile
            key={gym.id}
            gym={gym}
            onClick={() => openGym(gym)}
          />
        ))}
      </div>
      {selectedGym ? (
        <GymChallengeDialog
          key={selectedGym.id}
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          gym={selectedGym}
        />
      ) : null}
    </>
  );
}
