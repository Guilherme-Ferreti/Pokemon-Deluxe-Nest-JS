import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { Link } from 'react-router';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Button } from '@/shared/components/ui/button';
import { Separator } from '@/shared/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { routes } from '@/shared/lib/routes';
import { formatPokedexNumber } from '@/shared/lib/utils';
import type { SpeciesDetails } from '../../types/species';

type NavigationLinksProps = {
  species: SpeciesDetails;
};

export function NavigationLinks({ species }: NavigationLinksProps) {
  return (
    <nav
      className="flex h-13.5 items-center gap-4"
      aria-label="Pagination"
    >
      {species.previousSpecies ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              className="h-auto p-2!"
              variant="outline"
              asChild
              data-test="navigation-links__previous-link"
            >
              <Link
                aria-label={`Previous species page: ${species.previousSpecies.name}`}
                to={routes.pokedexSpecies(species.previousSpecies.slug)}
              >
                <IconChevronLeft />
                <div className="hidden flex-col gap-1 text-right @sm:flex">
                  <span className="text-[9px] font-black tracking-widest text-slate-400">
                    #
                    {formatPokedexNumber(species.previousSpecies.pokedexNumber)}
                  </span>
                  <span className="w-[10ch] truncate text-xs font-bold">
                    {species.previousSpecies.name}
                  </span>
                </div>
                <SpeciesPortrait
                  name={species.previousSpecies.name}
                  url={species.previousSpecies.portrait}
                />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent>{species.previousSpecies.name}</TooltipContent>
        </Tooltip>
      ) : null}
      {species.previousSpecies && species.nextSpecies ? (
        <Separator orientation="vertical" />
      ) : null}
      {species.nextSpecies ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              className="h-auto p-2!"
              variant="outline"
              asChild
              data-test="navigation-links__next-link"
            >
              <Link
                aria-label={`Next species page: ${species.nextSpecies.name}`}
                to={routes.pokedexSpecies(species.nextSpecies.slug)}
              >
                <SpeciesPortrait
                  name={species.nextSpecies.name}
                  url={species.nextSpecies.portrait}
                />
                <div className="hidden flex-col gap-1 @sm:flex">
                  <span className="text-[9px] font-black tracking-widest text-slate-400">
                    #{formatPokedexNumber(species.nextSpecies.pokedexNumber)}
                  </span>
                  <span className="w-[10ch] truncate text-xs font-bold">
                    {species.nextSpecies.name}
                  </span>
                </div>
                <IconChevronRight />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent>{species.nextSpecies.name}</TooltipContent>
        </Tooltip>
      ) : null}
    </nav>
  );
}
