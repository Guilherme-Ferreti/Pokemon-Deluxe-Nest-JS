import { IconClock } from '@tabler/icons-react';
import { useEffect, useEffectEvent, useState } from 'react';
import { AppCountdown } from '@/shared/components/content/AppCountdown';
import { PokemonEggSprite } from '@/shared/components/game/PokemonEggSprite';
import { IncubatorCard } from './IncubatorCard';

type IncubatorIncubatingCardProps = {
  index: number;
  startedAt: string;
  readyToHatchAt: string;
  onEggDue: () => void;
};

const CHECK_INTERVAL_IN_MS = 3000;

export function IncubatorIncubatingCard({
  index,
  startedAt,
  readyToHatchAt,
  onEggDue,
}: IncubatorIncubatingCardProps) {
  // The browser clock may be ahead of the server's, so this repeats until the
  // server reports the egg as ready, which replaces this card.
  const [isDue, setIsDue] = useState(false);

  const checkEgg = useEffectEvent(onEggDue);

  useEffect(() => {
    if (!isDue) return;

    checkEgg();

    const timer = setInterval(() => checkEgg(), CHECK_INTERVAL_IN_MS);

    return () => clearInterval(timer);
  }, [isDue]);

  return (
    <IncubatorCard
      data-test={`incubator-${index}-card--incubating`}
      index={index}
      badge={{ icon: IconClock, text: 'Incubating' }}
      picture={<PokemonEggSprite className="mx-auto" />}
      footer={
        <AppCountdown
          data-test={`incubator-${index}-card--incubating__countdown`}
          startDate={new Date(startedAt)}
          endDate={new Date(readyToHatchAt)}
          onComplete={() => setIsDue(true)}
        />
      }
    >
      What could be inside?
    </IncubatorCard>
  );
}
