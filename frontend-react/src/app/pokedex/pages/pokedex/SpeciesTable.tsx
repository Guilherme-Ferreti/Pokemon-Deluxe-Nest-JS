import { IconEye } from '@tabler/icons-react';
import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { InBoxIcon } from '@/shared/components/game/InBoxIcon';
import { NotInBoxIcon } from '@/shared/components/game/NotInBoxIcon';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { AppTableHeadSortable } from '@/shared/components/list/AppTableHeadSortable';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { generationLabels } from '@/shared/lib/labels';
import { toQuery } from '@/shared/lib/query';
import { routes } from '@/shared/lib/routes';
import { toggleSort } from '@/shared/lib/sort';
import { usePokedexFilters } from '../../hooks/usePokedexFilters';
import {
  defaultPokedexSort,
  type PokedexSort,
} from '../../types/pokedex-filters';
import type { SpeciesListItem } from '../../types/species';
import { useSetQuery } from '@/shared/hooks/useSetQuery';

type SpeciesTableProps = ComponentProps<typeof Table> & {
  speciesList: SpeciesListItem[];
  className?: string;
};

export function SpeciesTable({
  speciesList,
  className,
  ...props
}: SpeciesTableProps) {
  const setQuery = useSetQuery();

  const filters = usePokedexFilters();

  function sort(column: PokedexSort['sort']) {
    const sorted = toggleSort(filters, column, defaultPokedexSort);

    void setQuery(toQuery({ ...filters, ...sorted }));
  }

  return (
    <Table
      className={className}
      data-test="species-table"
      {...props}
    >
      <TableHeader>
        <TableRow>
          <TableHead className="w-12 whitespace-normal">Dex No.</TableHead>
          <TableHead>Portrait</TableHead>
          <AppTableHeadSortable
            className="w-50"
            title="Name"
            column="name"
            isText
            current={filters}
            onSort={sort}
          />
          <TableHead>Type(s)</TableHead>
          <TableHead>Generation</TableHead>
          <TableHead>Regular</TableHead>
          <TableHead>Shiny</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {speciesList.map((species, index) => (
          <TableRow key={species.id}>
            <TableCell
              className="text-muted-foreground"
              data-test={`species-table__row-${index + 1}-pokedex-number`}
            >
              {species.pokedexNumber}
            </TableCell>
            <TableCell>
              <SpeciesPortrait
                name={species.name}
                url={species.portrait}
              />
            </TableCell>
            <TableCell
              className="font-medium whitespace-normal"
              data-test={`species-table__row-${index + 1}-name`}
            >
              {species.name}
            </TableCell>
            <TableCell>
              <PokemonTypeBadges
                types={species.types}
                data-test={`species-table__row-${index + 1}-types`}
              />
            </TableCell>
            <TableCell
              className="text-muted-foreground"
              data-test={`species-table__row-${index + 1}-generation`}
            >
              {generationLabels[species.generation]}
            </TableCell>
            <TableCell>
              {species.regularInBox ? <InBoxIcon /> : <NotInBoxIcon />}
            </TableCell>
            <TableCell>
              {species.shinyInBox ? <InBoxIcon /> : <NotInBoxIcon />}
            </TableCell>
            <TableCell>
              <Link
                className="flex items-center gap-1 hover:underline"
                data-test={`species-table__view-species-${species.id}-link`}
                to={routes.pokedexSpecies(species.slug)}
              >
                <IconEye className="size-4" />
                <span aria-hidden="true">View</span>
                <span className="sr-only">View {species.name}</span>
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
