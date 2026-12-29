import { Badge } from '@/shared/components/ui/badge';
import type { PokemonGender } from '@/shared/lib/labels';
import { PokemonDisplayName } from './PokemonDisplayName';
import { SpeciesPortrait } from './SpeciesPortrait';

type ExperienceGainItemProps = {
  gain: {
    name: string;
    portrait: string | null;
    gender: PokemonGender;
    earnedExperience: number;
    levelBefore: number;
    levelAfter: number;
    isAtMaxLevel: boolean;
    isFromExperienceShare?: boolean;
  };
  /** It's only paid later. */
  isSaved?: boolean;
};

export function ExperienceGainItem({ gain, isSaved }: ExperienceGainItemProps) {
  return (
    <li className="flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm">
      <SpeciesPortrait
        className="size-10 shrink-0"
        url={gain.portrait}
        name={gain.name}
      />
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1">
        <PokemonDisplayName
          className="font-semibold wrap-anywhere"
          name={gain.name}
          gender={gain.gender}
        />
        {gain.isAtMaxLevel ? (
          <span className="text-muted-foreground">Max level</span>
        ) : (
          <span className="font-semibold text-green-700 tabular-nums dark:text-green-400">
            +{gain.earnedExperience.toLocaleString('en-US')} XP{' '}
            {isSaved && <>saved</>}
          </span>
        )}
        {gain.isFromExperienceShare && (
          <span className="text-muted-foreground">via XP Share</span>
        )}
        {gain.levelAfter > gain.levelBefore && (
          <Badge
            className="ml-auto rounded-md bg-card text-sm font-semibold"
            variant="outline"
          >
            Level up! {gain.levelBefore} → {gain.levelAfter}
          </Badge>
        )}
      </span>
    </li>
  );
}
