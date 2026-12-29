import {
  IconArrowsExchange,
  IconBuildingCastle,
  IconLock,
  IconStarFilled,
} from '@tabler/icons-react';
import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesSprite } from '@/shared/components/game/SpeciesSprite';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import type { PokemonDetails } from '../../types/pokemon-details';
import { PokemonActions } from './PokemonActions';

type PokemonHeroProps = {
  pokemon: PokemonDetails;
};

export function PokemonHero({ pokemon }: PokemonHeroProps) {
  function getExperiencePercentage() {
    const { experience } = pokemon;

    return experience ? (experience.current / experience.needed) * 100 : 100;
  }

  const experiencePercentage = getExperiencePercentage();

  const caughtOn = new Date(pokemon.caughtAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <Card
      className="@container/hero gap-0 p-0"
      data-test="pokemon-hero"
    >
      <div className="flex flex-col @xl/hero:flex-row">
        <div className="flex items-center justify-center bg-muted/40 p-6 @xl/hero:w-64">
          <SpeciesSprite
            className="size-36"
            url={pokemon.frontSprite}
            name={pokemon.name}
          />
        </div>
        <div className="flex flex-1 flex-col gap-4 p-6">
          <div className="flex flex-col gap-2">
            <h1
              className="text-3xl font-bold text-foreground"
              data-test="pokemon-hero__name"
            >
              <PokemonDisplayName
                name={pokemon.name}
                gender={pokemon.gender}
              />
            </h1>
            <div className="flex flex-wrap items-center gap-1">
              <PokemonTypeBadges types={pokemon.species.types} />
              <Badge
                className="tabular-nums"
                variant="secondary"
                data-test="pokemon-hero__level-indicator"
              >
                Lv {pokemon.level}
              </Badge>
              <Badge
                className="tabular-nums"
                variant="secondary"
                data-test="pokemon-hero__boost-indicator"
              >
                Boost +{pokemon.boost}
              </Badge>
              {pokemon.isShiny && (
                <Badge
                  className="border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
                  variant="outline"
                >
                  <IconStarFilled /> Shiny
                </Badge>
              )}
              {pokemon.isLocked && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant="outline"
                      tabIndex={0}
                      data-test="pokemon-hero__locked-indicator"
                    >
                      <IconLock /> Locked
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    Can't be released or traded until it's unlocked.
                  </TooltipContent>
                </Tooltip>
              )}
              {pokemon.isOnTradeHold && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant="outline"
                      tabIndex={0}
                      data-test="pokemon-hero__trade-hold-indicator"
                    >
                      <IconArrowsExchange /> On trade
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    It's in a listing or an offer, so it can't battle, join the
                    party, evolve, be released or use items until the trade is
                    over.
                  </TooltipContent>
                </Tooltip>
              )}
              {pokemon.isInTowerRun && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant="outline"
                      tabIndex={0}
                      data-test="pokemon-hero__tower-run-indicator"
                    >
                      <IconBuildingCastle /> In a Battle Tower run
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    Can't be released, traded or evolved during the run. Boosts
                    and TMs count from its next run.
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>
          <div className="flex max-w-md flex-col gap-1">
            {pokemon.experience ? (
              <>
                <Progress
                  className="h-1.5"
                  aria-label="XP to the next level"
                  value={experiencePercentage}
                />
                <span
                  className="text-xs text-muted-foreground tabular-nums"
                  data-test="pokemon-hero__experience-indicator"
                >
                  {pokemon.experience.current} / {pokemon.experience.needed} XP
                  to Lv {pokemon.level + 1}
                </span>
              </>
            ) : (
              <span
                className="text-xs text-muted-foreground"
                data-test="pokemon-hero__experience-indicator"
              >
                Max level
              </span>
            )}
          </div>
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <span className="inline-flex flex-wrap items-center gap-1">
              Caught in a{' '}
              <span className="inline-flex items-center gap-0.5 text-foreground">
                <ItemSprite
                  className="size-6"
                  name={pokemon.pokeball.name}
                  url={pokemon.pokeball.sprite}
                />{' '}
                {pokemon.pokeball.name}
              </span>{' '}
              · {caughtOn}
            </span>
          </div>
          <PokemonActions pokemon={pokemon} />
        </div>
      </div>
    </Card>
  );
}
