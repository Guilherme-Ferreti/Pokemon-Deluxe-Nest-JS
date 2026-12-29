import { useId } from 'react';
import { ExperienceGainItem } from '@/shared/components/game/ExperienceGainItem';
import { Badge } from '@/shared/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { cn } from '@/shared/lib/utils';
import { resultHeading, type EndedStatus } from '../../lib/result-heading';
import type { Battle } from '../../types/battle';
import { BattleResultActions } from './BattleResultActions';
import { BattleRewards } from './BattleRewards';

type BattleResultCardProps = {
  battle: Battle;
  status: EndedStatus;
  className?: string;
};

export function BattleResultCard({
  battle,
  status,
  className,
}: BattleResultCardProps) {
  const experienceTitleId = useId();

  const heading = resultHeading(battle, status);

  function getIsExperienceSaved() {
    const { towerRun } = battle;

    return !!towerRun && !towerRun.hasBattleEndedRun;
  }

  const isExperienceSaved = getIsExperienceSaved();

  function getExperienceTitle() {
    if (isExperienceSaved) return 'XP saved for the end of the run';

    return battle.towerRun ? 'XP from this run, paid now' : 'XP gained';
  }

  const experienceTitle = getExperienceTitle();

  function getNoExperienceReason() {
    const { trainer, opponent } = battle;

    return trainer
      ? `none of ${trainer.shortName}'s Pokémon were knocked out.`
      : `the wild ${opponent.name} wasn't knocked out or caught.`;
  }

  const noExperienceReason = getNoExperienceReason();

  return (
    <Card
      className={cn(
        'animate-in delay-500 duration-450 fill-mode-both fade-in slide-in-from-bottom-4 motion-reduce:animate-none',
        className,
      )}
      data-test="battle-result-card"
    >
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle
            className="text-xl font-bold sm:text-2xl"
            data-test="battle-result-card__title"
          >
            {heading.title}
          </CardTitle>
          {heading.badge ? (
            <Badge
              className="border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500 dark:bg-amber-950 dark:text-amber-300"
              variant="outline"
              data-test="battle-result-card__badge-indicator"
            >
              {heading.badge}
            </Badge>
          ) : null}
        </div>
        {heading.description ? (
          <CardDescription>{heading.description}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <BattleRewards battle={battle} />
        {battle.experienceGains.length > 0 ? (
          <section
            className="flex flex-col gap-2"
            aria-labelledby={experienceTitleId}
          >
            <h3
              className="text-sm font-semibold"
              id={experienceTitleId}
            >
              {experienceTitle}
            </h3>
            <ul
              className="flex flex-col gap-2"
              data-test="battle-result-card__xp-gains-list"
            >
              {battle.experienceGains.map((gain, index) => (
                <ExperienceGainItem
                  key={index}
                  gain={gain}
                  isSaved={isExperienceSaved}
                />
              ))}
            </ul>
            {isExperienceSaved && (
              <p className="text-xs text-muted-foreground">
                Tower XP is paid when the run ends.
              </p>
            )}
          </section>
        ) : (
          <p
            className="rounded-lg bg-muted p-3 text-sm text-muted-foreground"
            data-test="battle-result-card__no-experience-empty-state"
          >
            No XP this time: {noExperienceReason}
          </p>
        )}
      </CardContent>
      <CardFooter className="flex-wrap justify-end gap-2">
        <BattleResultActions battle={battle} />
      </CardFooter>
    </Card>
  );
}
