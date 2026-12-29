import { IconUser } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { MoneyAmount } from '@/shared/components/game/MoneyAmount';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import type { TrainerEncounter } from '../../types/exploration';

type TrainerEncounterCardProps = {
  encounter: TrainerEncounter;
  children?: ReactNode;
};

export function TrainerEncounterCard({
  encounter,
  children,
}: TrainerEncounterCardProps) {
  return (
    <Card
      className="mx-auto w-full max-w-md items-center gap-4 px-6 text-center"
      data-test="trainer-encounter-card"
    >
      <div
        className="flex size-40 items-center justify-center rounded-full bg-muted text-muted-foreground"
        aria-hidden="true"
      >
        <IconUser className="size-16" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <Badge variant="secondary">Trainer</Badge>
        <h2
          className="text-xl font-bold"
          data-test="trainer-encounter-card__title"
        >
          {encounter.name} wants to battle!
        </h2>
        <ul
          className="flex flex-wrap justify-center gap-1.5"
          aria-label="Trainer's team"
        >
          {encounter.team.map((member, index) => (
            <li
              className="rounded-lg border p-1"
              key={index}
            >
              <SpeciesPortrait
                className="size-10"
                url={member.portrait}
                name={member.name}
              />
            </li>
          ))}
        </ul>
        <span className="text-sm text-muted-foreground tabular-nums">
          {encounter.team.length} Pokémon · Lv {encounter.levelRange} · pays{' '}
          <MoneyAmount
            className="font-semibold text-foreground"
            amount={encounter.payout}
          />
        </span>
      </div>
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
    </Card>
  );
}
