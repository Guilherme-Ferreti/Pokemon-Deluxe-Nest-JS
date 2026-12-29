import { MoneyAmount } from '@/shared/components/game/MoneyAmount';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { TrainerAvatar } from '@/shared/components/game/TrainerAvatar';
import { Badge } from '@/shared/components/ui/badge';
import { formatMoney } from '@/shared/lib/utils';
import type { Trainer } from '../../types/trainer';
import { TrainerChallengeButton } from './TrainerChallengeButton';
import { TrainerTeamDialog } from './TrainerTeamDialog';

type TrainerRowProps = {
  trainer: Trainer;
};

export function TrainerRow({ trainer }: TrainerRowProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3"
      data-test={`trainer-${trainer.slug}-row`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <TrainerAvatar
          name={trainer.name}
          sprite={trainer.sprite}
        />
        <div className="flex min-w-0 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{trainer.name}</span>
            {trainer.hasShiny && (
              <Badge
                className="border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
                variant="outline"
              >
                Has a shiny
              </Badge>
            )}
          </span>
          <span className="text-sm text-muted-foreground tabular-nums">
            {trainer.team.length} Pokémon · Lv {trainer.levelRange}
          </span>
          <PokemonTypeBadges types={trainer.types} />
        </div>
      </div>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
        <div className="flex flex-col items-end">
          <MoneyAmount
            className="font-semibold"
            amount={trainer.payout}
          />
          {trainer.estimatedPayout < trainer.payout && (
            <span
              className="text-xs text-muted-foreground"
              data-test={`trainer-${trainer.slug}-row__estimated-payout`}
            >
              You'd get about {formatMoney(trainer.estimatedPayout)} (your team
              is stronger)
            </span>
          )}
        </div>
        <TrainerTeamDialog trainer={trainer} />
        <TrainerChallengeButton
          variant="outline"
          trainerId={trainer.id}
          data-test={`trainer-${trainer.slug}-row__challenge-button`}
        />
      </div>
    </div>
  );
}
