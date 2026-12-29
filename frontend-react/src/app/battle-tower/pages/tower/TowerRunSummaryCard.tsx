import { IconTrophy } from '@tabler/icons-react';
import { useId } from 'react';
import { Link } from 'react-router';
import { ExperienceGainItem } from '@/shared/components/game/ExperienceGainItem';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { routes } from '@/shared/lib/routes';
import { countOf, formatNumber } from '@/shared/lib/utils';
import type { TowerEndedRun } from '../../types/tower';

type TowerRunSummaryCardProps = {
  run: TowerEndedRun;
  topFloor: number;
  onStartNewRun: () => void;
};

export function TowerRunSummaryCard({
  run,
  topFloor,
  onStartNewRun,
}: TowerRunSummaryCardProps) {
  const experienceTitleId = useId();

  const paidTeam = run.team.flatMap(({ payment, ...member }) =>
    payment ? [{ ...member, payment }] : [],
  );

  return (
    <Card data-test="tower-run-summary-card">
      <CardHeader className="flex flex-col gap-1">
        {run.isNewBest && (
          <Badge
            className="border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500 dark:bg-amber-950 dark:text-amber-300"
            variant="outline"
            data-test="tower-run-summary-card__new-best-indicator"
          >
            <IconTrophy /> New best floor!
          </Badge>
        )}
        <CardTitle
          className="text-xl"
          data-test="tower-run-summary-card__title"
        >
          {run.floorsClimbed >= topFloor
            ? 'You reached the top of the Tower!'
            : `Run over at floor ${formatNumber(run.floorsClimbed + 1)}`}
        </CardTitle>
        <CardDescription>
          You climbed {countOf(run.floorsClimbed, 'floor')} and earned{' '}
          {countOf(run.battlePointsEarned, 'Battle Point')}.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <section
          className="flex flex-col gap-2"
          aria-labelledby={experienceTitleId}
        >
          <h2
            className="text-sm font-semibold"
            id={experienceTitleId}
          >
            XP from this run
          </h2>
          <ul className="grid grid-cols-1 gap-2 @2xl/main-content:grid-cols-2">
            {paidTeam.map(({ pokemonId, name, gender, portrait, payment }) => (
              <ExperienceGainItem
                key={pokemonId}
                gain={{ ...payment, name, gender, portrait }}
              />
            ))}
          </ul>
        </section>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="lg"
            data-test="tower-run-summary-card__start-new-run-button"
            onClick={() => onStartNewRun()}
          >
            Start a new run
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
          >
            <Link to={routes.dashboard()}>Back to Dashboard</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
