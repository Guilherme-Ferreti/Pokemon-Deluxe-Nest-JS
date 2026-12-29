import { IconChevronLeft } from '@tabler/icons-react';
import { Card, CardContent, CardTitle } from '@/shared/components/ui/card';
import { cn } from '@/shared/lib/utils';

type PokemonFaintedCardProps = {
  pokemonName: string;
  className?: string;
};

export function PokemonFaintedCard({
  pokemonName,
  className,
}: PokemonFaintedCardProps) {
  return (
    <Card
      className={cn(
        'animate-in duration-300 fade-in slide-in-from-bottom-2 motion-reduce:animate-none',
        className,
      )}
      role="status"
      data-test="pokemon-fainted-card"
    >
      <CardContent className="flex items-center gap-3.5">
        <IconChevronLeft
          className="size-7 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-1">
          <CardTitle
            className="text-lg"
            data-test="pokemon-fainted-card__title"
          >
            {pokemonName} fainted!
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Pick who to send out in Your team, then press Send out. This doesn't
            use a turn.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
