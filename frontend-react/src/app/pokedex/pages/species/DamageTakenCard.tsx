import { Fragment } from 'react';
import { AppInfoCard } from '@/shared/components/content/AppInfoCard';
import { AppInfoCardSectionTitle } from '@/shared/components/content/AppInfoCardSectionTitle';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { Separator } from '@/shared/components/ui/separator';
import type { PokemonType } from '@/shared/lib/labels';
import type { SpeciesDetails } from '../../types/species';

type DamageTakenCardProps = {
  species: SpeciesDetails;
};

const MULTIPLIERS = [4, 2, 1, 0.5, 0.25, 0];

export function DamageTakenCard({ species }: DamageTakenCardProps) {
  const rows = MULTIPLIERS.map((multiplier) => ({
    multiplier: `x${multiplier}`,
    types: getTypesForMultiplier(multiplier),
  }));

  function getTypesForMultiplier(multiplier: number) {
    const types = Object.keys(species.damageTaken) as PokemonType[];

    return types
      .filter((type) => species.damageTaken[type] === multiplier)
      .sort();
  }

  return (
    <AppInfoCard
      title="Damage Taken"
      data-test="damage-taken-card"
      description={`The effectiveness of each type on ${species.name}`}
    >
      {rows.map((row, index) => (
        <Fragment key={row.multiplier}>
          <div className="flex justify-between gap-6">
            <AppInfoCardSectionTitle title={row.multiplier} />
            {row.types.length > 0 ? (
              <div className="flex w-full flex-wrap justify-end gap-2">
                {row.types.map((type) => (
                  <PokemonTypeBadges
                    key={type}
                    types={[type]}
                  />
                ))}
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">None</span>
            )}
          </div>
          {index < rows.length - 1 && <Separator />}
        </Fragment>
      ))}
    </AppInfoCard>
  );
}
