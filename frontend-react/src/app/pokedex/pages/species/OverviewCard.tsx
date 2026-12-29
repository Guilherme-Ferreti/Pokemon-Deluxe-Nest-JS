import { AppInfoCard } from '@/shared/components/content/AppInfoCard';
import { AppInfoCardRow } from '@/shared/components/content/AppInfoCardRow';
import { PokemonGenderIcon } from '@/shared/components/game/PokemonGenderIcon';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Badge } from '@/shared/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { generationLabels, speciesTraitLabels } from '@/shared/lib/labels';
import type { SpeciesDetails } from '../../types/species';

type OverviewCardProps = {
  species: SpeciesDetails;
};

export function OverviewCard({ species }: OverviewCardProps) {
  return (
    <AppInfoCard
      title="Pokédex Data"
      data-test="overview-card"
    >
      <AppInfoCardRow title="Regular/Shiny">
        <div className="flex gap-2">
          <Tooltip>
            <TooltipTrigger>
              {species.portraits.regular ? (
                <SpeciesPortrait
                  url={species.portraits.regular}
                  name={species.name}
                />
              ) : null}
            </TooltipTrigger>
            <TooltipContent>Regular</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger>
              {species.portraits.shiny ? (
                <SpeciesPortrait
                  url={species.portraits.shiny}
                  name={species.name}
                />
              ) : null}
            </TooltipTrigger>
            <TooltipContent>Shiny</TooltipContent>
          </Tooltip>
        </div>
      </AppInfoCardRow>
      <AppInfoCardRow
        title="Type(s)"
        data-test="overview-card__types"
      >
        <PokemonTypeBadges types={species.types} />
      </AppInfoCardRow>
      <AppInfoCardRow
        title="Generation"
        data-test="overview-card__generation"
        text={generationLabels[species.generation]}
      />
      {species.catchRatePercentage !== null ? (
        <AppInfoCardRow
          title="Catch Rate"
          text={`${species.catchRatePercentage}%`}
        />
      ) : (
        <AppInfoCardRow title="Catch Rate">
          <Tooltip>
            <TooltipTrigger className="text-sm text-muted-foreground">
              Not found in the wild
            </TooltipTrigger>
            <TooltipContent>
              Obtained only by evolving or hatching from an Egg.
            </TooltipContent>
          </Tooltip>
        </AppInfoCardRow>
      )}
      {species.traits.length > 0 ? (
        <AppInfoCardRow
          title="Traits"
          data-test="overview-card__traits"
        >
          <div className="flex flex-wrap gap-2">
            {species.traits.map((trait) => (
              <Badge
                className="text-xs font-medium"
                key={trait}
                variant="outline"
              >
                {speciesTraitLabels[trait]}
              </Badge>
            ))}
          </div>
        </AppInfoCardRow>
      ) : (
        <AppInfoCardRow
          title="Traits"
          data-test="overview-card__traits"
        >
          <span className="text-sm text-muted-foreground">None</span>
        </AppInfoCardRow>
      )}
      {!species.genderRatio ? (
        <AppInfoCardRow
          title="Gender Rate"
          text="Genderless"
          data-test="overview-card__gender-rate-genderless"
        />
      ) : (
        <AppInfoCardRow title="Gender Rate">
          <span className="flex items-center gap-1 text-sm text-foreground">
            {species.genderRatio.male ? (
              <span
                className="flex items-center gap-0.5"
                data-test="overview-card__gender-rate-male"
              >
                {species.genderRatio.male}% <PokemonGenderIcon gender="male" />
              </span>
            ) : null}
            {species.genderRatio.male && species.genderRatio.female ? (
              <span>/</span>
            ) : null}
            {species.genderRatio.female ? (
              <span
                className="flex items-center gap-0.5"
                data-test="overview-card__gender-rate-female"
              >
                {species.genderRatio.female}%{' '}
                <PokemonGenderIcon gender="female" />
              </span>
            ) : null}
          </span>
        </AppInfoCardRow>
      )}
    </AppInfoCard>
  );
}
