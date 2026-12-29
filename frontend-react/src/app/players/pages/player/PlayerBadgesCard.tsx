import { IconCheck } from '@tabler/icons-react';
import { Badge } from '@/shared/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { regionLabels } from '@/shared/lib/labels';
import { cn } from '@/shared/lib/utils';
import type { RegionProgress } from '../../types/player';

type PlayerBadgesCardProps = {
  regions: RegionProgress[];
};

const earnedCount = ({ badges }: RegionProgress) =>
  badges.filter((badge) => badge.isEarned).length;

const hasProgress = (region: RegionProgress) =>
  earnedCount(region) > 0 || region.hasBeatenEliteFour || region.isChampion;

export function PlayerBadgesCard({ regions }: PlayerBadgesCardProps) {
  const startedRegions = regions.filter(hasProgress);

  const untouchedRegions = regions.filter((region) => !hasProgress(region));

  function getNoBadgesText() {
    if (startedRegions.length === 0) return 'No badges yet.';

    const names = untouchedRegions.map(({ region }) => regionLabels[region]);

    return `No badges yet in ${names.join(', ')}.`;
  }

  const noBadgesText = getNoBadgesText();

  return (
    <Card data-test="player-badges-card">
      <CardHeader>
        <CardTitle>Badges</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {startedRegions.length > 0 && (
          <ul className="flex flex-col divide-y">
            {startedRegions.map((region) => (
              <li
                className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2"
                key={region.region}
                data-test={`player-badges-card__region-${region.region}-item`}
              >
                <span className="w-16 text-sm font-semibold">
                  {regionLabels[region.region]}
                </span>
                <span
                  className="flex gap-1.5"
                  role="img"
                  aria-label={`${earnedCount(region)} of ${region.badges.length} badges`}
                >
                  {region.badges.map((badge) => (
                    <span
                      className={cn(
                        'size-4 rounded-[5px] border-2',
                        badge.isEarned
                          ? 'border-amber-400 bg-amber-100 dark:border-amber-500 dark:bg-amber-950'
                          : 'border-dashed border-muted-foreground/40',
                      )}
                      key={badge.name}
                      title={
                        badge.isEarned
                          ? badge.name
                          : `${badge.name}: not earned`
                      }
                    />
                  ))}
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {earnedCount(region)} / {region.badges.length}
                </span>
                <span className="flex gap-1.5">
                  {region.hasBeatenEliteFour && (
                    <Badge variant="secondary">
                      Elite Four <IconCheck />
                    </Badge>
                  )}
                  {region.isChampion && (
                    <Badge
                      className="border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
                      variant="outline"
                    >
                      Champion
                    </Badge>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
        {untouchedRegions.length > 0 && (
          <p
            className="text-sm text-muted-foreground"
            data-test="player-badges-card__no-badges-text"
          >
            {noBadgesText}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
