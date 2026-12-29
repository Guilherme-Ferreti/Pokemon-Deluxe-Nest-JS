import { IconChartBar } from '@tabler/icons-react';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { formatMultiplier, formatPercentageChange } from '@/shared/lib/stats';
import type { PokemonDetails, PokemonStat } from '../../types/pokemon-details';

type PokemonStatsDialogProps = {
  pokemon: PokemonDetails;
};

export function PokemonStatsDialog({ pokemon }: PokemonStatsDialogProps) {
  const describeParts = (stat: PokemonStat, base: string) =>
    [
      `Level ${pokemon.level}: ${base}`,
      `Boost +${pokemon.boost}: ${formatMultiplier(stat.boostMultiplier)}`,
      stat.shinyMultiplier === null
        ? null
        : `Shiny: ${formatMultiplier(stat.shinyMultiplier)}`,
    ]
      .filter((part) => part !== null)
      .join(' · ');

  function getRows() {
    const { hp, attack, damageTaken } = pokemon.stats;

    return [
      {
        key: 'hp',
        title: 'HP',
        value: String(hp.value),
        caption: 'Max HP',
        parts: describeParts(hp, String(hp.base)),
      },
      {
        key: 'attack',
        title: 'Attack',
        value: formatMultiplier(attack.value),
        caption: 'Damage multiplier',
        parts: describeParts(attack, formatMultiplier(attack.base)),
      },
      {
        key: 'defense',
        title: 'Defense',
        value: formatPercentageChange(damageTaken.value),
        caption: 'Damage taken',
        parts: describeParts(damageTaken, 'x1'),
      },
    ];
  }

  const rows = getRows();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          data-test="pokemon-stats-dialog__open-button"
        >
          <IconChartBar /> Stats
        </Button>
      </DialogTrigger>
      <DialogContent data-test="pokemon-stats-dialog">
        <DialogHeader>
          <DialogTitle>{pokemon.name}'s stats</DialogTitle>
          <DialogDescription>
            What each stat is made of: level, boost and shine.
          </DialogDescription>
        </DialogHeader>
        <dl className="flex flex-col divide-y">
          {rows.map((row) => (
            <div
              className="flex items-baseline justify-between gap-3 py-3 first:pt-0 last:pb-0"
              key={row.key}
            >
              <dt className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{row.title}</span>
                <span
                  className="text-xs text-muted-foreground"
                  data-test={`pokemon-stats-dialog__${row.key}-parts-text`}
                >
                  {row.parts}
                </span>
              </dt>
              <dd className="flex shrink-0 flex-col items-end">
                <span
                  className="text-base font-semibold tabular-nums"
                  data-test={`pokemon-stats-dialog__${row.key}-indicator`}
                >
                  {row.value}
                </span>
                <span className="text-xs text-muted-foreground">
                  {row.caption}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
