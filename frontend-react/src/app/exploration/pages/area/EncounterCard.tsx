import { IconStarFilled } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { PokemonGenderIcon } from '@/shared/components/game/PokemonGenderIcon';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesSprite } from '@/shared/components/game/SpeciesSprite';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { speciesTraitLabels } from '@/shared/lib/labels';
import { cn } from '@/shared/lib/utils';
import type { WildEncounter } from '../../types/exploration';

type EncounterCardProps = {
  encounter: WildEncounter;
  children?: ReactNode;
};

export function EncounterCard({ encounter, children }: EncounterCardProps) {
  function getRarityLabel() {
    const { rareTrait } = encounter;

    return rareTrait && speciesTraitLabels[rareTrait];
  }

  const rarityLabel = getRarityLabel();

  const isRare = encounter.isShiny || rarityLabel !== null;

  return (
    <Card
      className={cn(
        'mx-auto w-full max-w-md items-center gap-4 px-6 text-center',
        rarityLabel !== null &&
          'border-amber-400 ring-1 ring-amber-400 dark:border-amber-500 dark:ring-amber-500',
      )}
      data-test="encounter-card"
    >
      <SpeciesSprite
        className="size-40"
        url={encounter.sprite}
        name={encounter.name}
      />
      <div className="flex flex-col items-center gap-1.5">
        {isRare && (
          <div className="flex flex-wrap justify-center gap-1">
            {encounter.isShiny && (
              <Badge
                className="border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
                variant="outline"
              >
                <IconStarFilled /> Shiny
              </Badge>
            )}
            {rarityLabel ? (
              <Badge
                className="border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
                variant="outline"
              >
                {rarityLabel}
              </Badge>
            ) : null}
          </div>
        )}
        <h2
          className="text-xl font-bold"
          data-test="encounter-card__title"
        >
          A wild {encounter.name} appeared!
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {encounter.gender !== 'genderless' && (
            <PokemonGenderIcon gender={encounter.gender} />
          )}
          <Badge
            className="tabular-nums"
            variant="outline"
          >
            Lv {encounter.level}
          </Badge>
          <PokemonTypeBadges types={encounter.types} />
        </div>
        {rarityLabel ? (
          <p className="text-sm text-muted-foreground">
            {rarityLabel} Pokémon are much harder to catch. Weaken it and put it
            to sleep first.
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
    </Card>
  );
}
