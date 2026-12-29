import {
  IconArrowsExchange,
  IconBook,
  IconCircleMinus,
  IconCirclePlus,
  IconDotsVertical,
  IconEye,
} from '@tabler/icons-react';
import { PokemonGenderIcon } from '@/shared/components/game/PokemonGenderIcon';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesSprite } from '@/shared/components/game/SpeciesSprite';
import { AppNavLink } from '@/shared/components/layout/AppNavLink';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { Spinner } from '@/shared/components/ui/spinner';
import { routes } from '@/shared/lib/routes';
import type { BoxPokemon } from '../../types/box-pokemon';

type PokemonCardProps = {
  pokemon: BoxPokemon;
  isLastInParty: boolean;
  canChangeParty: boolean;
  isChangingParty: boolean;
  onAddToParty: () => void;
  onRemoveFromParty: () => void;
};

export function PokemonCard({
  pokemon,
  isLastInParty,
  canChangeParty,
  isChangingParty,
  onAddToParty,
  onRemoveFromParty,
}: PokemonCardProps) {
  return (
    <Card
      className="relative h-full gap-2 p-4 transition-shadow hover:shadow-md"
      data-test={`pokemon-${pokemon.id}-card`}
    >
      {pokemon.inParty ? (
        <Badge
          className="absolute -top-2 -right-2 border-border shadow-sm"
          variant="secondary"
          data-test={`pokemon-${pokemon.id}-card__in-party-indicator`}
        >
          In party
        </Badge>
      ) : (
        pokemon.isOnTradeHold && (
          <Badge
            className="absolute -top-2 -right-2 bg-background shadow-sm"
            variant="outline"
            data-test={`pokemon-${pokemon.id}-card__trade-hold-indicator`}
          >
            <IconArrowsExchange /> On trade
          </Badge>
        )
      )}
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <SpeciesSprite
          url={pokemon.frontSprite}
          name={pokemon.name}
        />
        <div className="flex flex-col">
          <div className="flex justify-between gap-1">
            <p
              className="self-center text-sm font-semibold text-foreground"
              data-test={`pokemon-${pokemon.id}-card__name`}
            >
              {pokemon.name}
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  className="text-ring"
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  data-test={`pokemon-${pokemon.id}-card__open-dropdown-menu-button`}
                  aria-label={`Actions for ${pokemon.name}`}
                  aria-busy={isChangingParty}
                >
                  {isChangingParty ? <Spinner /> : <IconDotsVertical />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <AppNavLink
                    title="View"
                    to={routes.boxPokemon(pokemon.id)}
                    icon={IconEye}
                    data-test={`pokemon-${pokemon.id}-card__view-pokemon-link`}
                  />
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <AppNavLink
                    title="Pokédex"
                    to={routes.pokedexSpecies(pokemon.species.slug)}
                    icon={IconBook}
                    data-test={`pokemon-${pokemon.id}-card__view-species-link`}
                  />
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {pokemon.inParty ? (
                  <DropdownMenuItem
                    disabled={isLastInParty || !canChangeParty}
                    data-test={`pokemon-${pokemon.id}-card__remove-from-party-button`}
                    onSelect={() => onRemoveFromParty()}
                  >
                    <IconCircleMinus />
                    <span className="flex flex-col">
                      Remove from party{' '}
                      {isLastInParty && (
                        <span className="text-xs text-muted-foreground">
                          Your party needs at least one Pokémon
                        </span>
                      )}
                    </span>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    disabled={pokemon.isOnTradeHold || !canChangeParty}
                    data-test={`pokemon-${pokemon.id}-card__add-to-party-button`}
                    onSelect={() => onAddToParty()}
                  >
                    <IconCirclePlus />
                    <span className="flex flex-col">
                      Add to party{' '}
                      {pokemon.isOnTradeHold && (
                        <span className="text-xs text-muted-foreground">
                          On trade hold until the trade is over
                        </span>
                      )}
                    </span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <PokemonTypeBadges
            className="mt-1.5"
            data-test={`pokemon-${pokemon.id}-card__types`}
            types={pokemon.species.types}
          />
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between rounded bg-blue-100/40 px-2 py-1 text-xs text-muted-foreground dark:bg-transparent">
        <div>
          <span
            className="flex items-center gap-0.5"
            data-test={`pokemon-${pokemon.id}-card__gender`}
          >
            Gender: <PokemonGenderIcon gender={pokemon.gender} />
          </span>
        </div>
        <div>
          <span aria-hidden="true">Lv.</span>
          <span className="sr-only">Level</span>
          <span
            className="font-medium text-foreground"
            data-test={`pokemon-${pokemon.id}-card__level`}
          >
            {pokemon.level}
          </span>
        </div>
        <span data-test={`pokemon-${pokemon.id}-card__experience`}>
          {pokemon.experience} XP
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="text-xxs font-medium tracking-wide text-muted-foreground uppercase">
          Moves
        </p>
        <ul className="grid grid-cols-2 gap-0.5">
          {pokemon.moves.map((move, index) => (
            <li
              className="flex items-center gap-1"
              key={move.name}
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-300" />
              <span
                className="truncate text-xs text-foreground"
                title={move.name}
                data-test={`pokemon-${pokemon.id}-card__move-${index + 1}`}
              >
                {move.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
