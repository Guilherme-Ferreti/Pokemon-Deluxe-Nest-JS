import { PlayerNameLink } from '@/shared/components/game/PlayerNameLink';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { useApiData } from '@/shared/hooks/useApiData';
import { formatTimeAgo } from '@/shared/lib/time';
import type { LatestCapture } from '../../types/dashboard';
import { DashboardCard } from './DashboardCard';

export function LatestCapturesCard() {
  const captures = useApiData<LatestCapture[]>('/dashboard/latest-captures');

  return (
    <DashboardCard
      title="Latest captures"
      data-test="latest-captures-card"
      source={captures}
      skeletonRows={5}
    >
      {captures.data?.length ? (
        <ul className="flex flex-col divide-y">
          {captures.data.map((capture) => (
            <li
              className="flex items-center gap-3 px-4 py-2 text-sm"
              key={capture.id}
              data-test="latest-captures-card__capture-item"
            >
              <SpeciesPortrait
                className="shrink-0"
                url={capture.portrait}
                name={capture.pokemonName}
              />
              <span className="flex-1">
                <PlayerNameLink
                  id={capture.playerId}
                  name={capture.playerName}
                />{' '}
                {capture.source === 'egg' ? 'hatched' : 'caught'}{' '}
                <strong>{capture.pokemonName}</strong> Lv {capture.level}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatTimeAgo(capture.capturedAt)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p
          className="px-4 text-sm text-muted-foreground"
          data-test="latest-captures-card__empty-state"
        >
          No notable captures yet.
        </p>
      )}
    </DashboardCard>
  );
}
