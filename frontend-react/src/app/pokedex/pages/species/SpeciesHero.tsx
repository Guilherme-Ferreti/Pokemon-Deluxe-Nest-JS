import { Card } from '@/shared/components/ui/card';
import { formatPokedexNumber } from '@/shared/lib/utils';
import type { SpeciesDetails } from '../../types/species';

type SpeciesHeroProps = {
  species: SpeciesDetails;
};

export function SpeciesHero({ species }: SpeciesHeroProps) {
  return (
    <Card className="@container/hero gap-0 p-0">
      <div className="flex h-full flex-col @md/hero:flex-row">
        <div className="flex items-center justify-center bg-muted/40 p-6 @md/hero:w-2/5">
          <img
            className="size-32 object-contain @md/hero:size-36"
            src={species.sprites.frontDefault ?? undefined}
            alt={`${species.name} sprite`}
          />
        </div>
        <div className="flex flex-1 flex-col gap-4 p-6">
          <p
            className="text-xs leading-none font-black tracking-widest text-muted-foreground uppercase"
            data-test="species-hero__pokedex-number"
          >
            #{formatPokedexNumber(species.pokedexNumber)}
          </p>
          <div className="flex flex-col gap-1">
            <h1
              className="text-3xl font-bold text-foreground"
              data-test="species-hero__name"
            >
              {species.name}
            </h1>
            <p
              className="text-base text-muted-foreground"
              data-test="species-hero__genus"
            >
              {species.genus}
            </p>
          </div>
          <p
            className="min-h-[4lh] text-muted-foreground"
            data-test="species-hero__text-entry"
          >
            {species.textEntry}
          </p>
        </div>
      </div>
    </Card>
  );
}
