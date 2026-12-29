import { Fragment } from 'react';
import { AppInfoCard } from '@/shared/components/content/AppInfoCard';
import { AppInfoCardSectionTitle } from '@/shared/components/content/AppInfoCardSectionTitle';
import { EvolutionRequirementText } from '@/shared/components/game/EvolutionRequirementText';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { AppNavLink } from '@/shared/components/layout/AppNavLink';
import { Separator } from '@/shared/components/ui/separator';
import { routes } from '@/shared/lib/routes';
import type { SpeciesDetails } from '../../types/species';

type EvolutionChainCardProps = {
  species: SpeciesDetails;
};

export function EvolutionChainCard({ species }: EvolutionChainCardProps) {
  const sections = [
    {
      title: 'Evolves from',
      evolutions: species.evolutionChain.previous,
      emptyMessage: 'This Pokémon does not have previous evolutions',
    },
    {
      title: 'Evolves into',
      evolutions: species.evolutionChain.into,
      emptyMessage: 'This Pokémon does not evolve',
    },
  ];

  return (
    <AppInfoCard
      title="Evolutions"
      data-test="evolution-chain-card"
    >
      {sections.map((section, index) => (
        <Fragment key={section.title}>
          <AppInfoCardSectionTitle title={section.title} />
          {section.evolutions.length > 0 ? (
            <ul className="list-inside text-sm">
              {section.evolutions.map((evolution) => (
                <li
                  className="mb-2 grid grid-cols-[auto_1fr]"
                  key={evolution.species.name}
                >
                  <SpeciesPortrait
                    className="mr-2 inline-block"
                    url={evolution.species.portrait}
                    name={evolution.species.name}
                  />
                  <span className="self-center">
                    <AppNavLink
                      className="font-medium underline"
                      data-test={`evolution-chain-card__evolution-${index + 1}-species-link`}
                      to={routes.pokedexSpecies(evolution.species.slug)}
                      title={evolution.species.name}
                    />{' '}
                    <EvolutionRequirementText
                      minLevel={evolution.minLevel}
                      evolutionItem={evolution.evolutionItem}
                      gender={evolution.gender}
                      itemTestId={`evolution-chain-card__evolution-${index + 1}-item`}
                    />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {section.emptyMessage}
            </p>
          )}
          {index < sections.length - 1 && <Separator />}
        </Fragment>
      ))}
    </AppInfoCard>
  );
}
