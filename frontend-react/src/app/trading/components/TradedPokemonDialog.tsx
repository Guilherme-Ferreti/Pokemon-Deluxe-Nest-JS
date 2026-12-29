import { IconStarFilled } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesSprite } from '@/shared/components/game/SpeciesSprite';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollContent,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { formatMultiplier, formatPercentageChange } from '@/shared/lib/stats';
import type { TradedPokemonDetails } from '../types/trade';
import { TradedMoveChip } from './TradedMoveChip';

type TradedPokemonDialogProps = {
  pokemon: TradedPokemonDetails;
  children?: ReactNode;
};

export function TradedPokemonDialog({
  pokemon,
  children,
}: TradedPokemonDialogProps) {
  const stats = [
    {
      key: 'hp',
      title: 'HP',
      value: pokemon.stats.hp,
    },
    {
      key: 'attack',
      title: 'Attack',
      value: formatMultiplier(pokemon.stats.attack),
    },
    {
      key: 'defense',
      title: 'Damage taken',
      value: formatPercentageChange(pokemon.stats.damageTaken),
    },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogScrollContent
        className="sm:max-w-2xl"
        data-test="traded-pokemon-dialog"
      >
        <DialogHeader className="flex-row items-center gap-4 text-left">
          <SpeciesSprite
            className="size-24 shrink-0"
            url={pokemon.frontSprite}
            name={pokemon.name}
          />
          <div className="flex min-w-0 flex-col gap-2">
            <DialogTitle
              className="text-xl"
              data-test="traded-pokemon-dialog__name"
            >
              <PokemonDisplayName
                name={pokemon.name}
                gender={pokemon.gender}
              />
            </DialogTitle>
            <div className="flex flex-wrap items-center gap-1">
              <Badge
                className="tabular-nums"
                variant="secondary"
              >
                Lv {pokemon.level}
              </Badge>
              <Badge
                className="tabular-nums"
                variant="secondary"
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
              <PokemonTypeBadges types={pokemon.types} />
            </div>
            <DialogDescription
              className="inline-flex flex-wrap items-center gap-1"
              data-test="traded-pokemon-dialog__catch-text"
            >
              Caught in a{' '}
              <span className="inline-flex items-center gap-0.5 text-foreground">
                <ItemSprite
                  className="size-5"
                  name={pokemon.pokeball.name}
                  url={pokemon.pokeball.sprite}
                />{' '}
                {pokemon.pokeball.name}
              </span>{' '}
              {pokemon.originalTrainerName ? (
                <>· Original trainer: {pokemon.originalTrainerName}</>
              ) : null}
            </DialogDescription>
          </div>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-[12rem_1fr]">
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">Stats</h3>
            <dl
              className="flex flex-col divide-y text-sm"
              data-test="traded-pokemon-dialog__stats"
            >
              {stats.map((stat) => (
                <div
                  className="flex justify-between gap-2 py-1.5"
                  key={stat.key}
                >
                  <dt className="text-muted-foreground">{stat.title}</dt>
                  <dd
                    className="font-medium tabular-nums"
                    data-test={`traded-pokemon-dialog__${stat.key}-indicator`}
                  >
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <div className="flex min-w-0 flex-col gap-4">
            <section className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">Active moves</h3>
              {pokemon.activeMoves.length > 0 ? (
                <ul
                  className="flex flex-wrap gap-1.5"
                  data-test="traded-pokemon-dialog__active-move-list"
                >
                  {pokemon.activeMoves.map((move) => (
                    <TradedMoveChip
                      key={move.id}
                      move={move}
                    />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No active moves</p>
              )}
            </section>
            <section className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">
                Known moves{' '}
                <span className="font-normal text-muted-foreground tabular-nums">
                  · {pokemon.knownMoves.length}
                </span>
              </h3>
              <ul
                className="flex flex-wrap gap-1.5"
                data-test="traded-pokemon-dialog__known-move-list"
              >
                {pokemon.knownMoves.map((move) => (
                  <TradedMoveChip
                    key={move.id}
                    move={move}
                  />
                ))}
              </ul>
            </section>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
            >
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogScrollContent>
    </Dialog>
  );
}
