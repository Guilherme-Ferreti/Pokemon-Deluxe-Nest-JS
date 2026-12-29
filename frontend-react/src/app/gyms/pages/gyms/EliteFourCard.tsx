import { IconLock } from '@tabler/icons-react';
import { AppButton } from '@/shared/components/form/AppButton';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { regionLabels, type Region } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/utils';
import { EliteFourQuitDialog } from '../../components/EliteFourQuitDialog';
import { useGymActions } from '../../hooks/useGymActions';
import type { EliteFour } from '../../types/gym';
import { EliteFourMembers } from './EliteFourMembers';

type EliteFourCardProps = {
  region: Region;
  eliteFour: EliteFour;
  gymCount: number;
  badgeCount: number;
  onQuit: () => void;
};

export function EliteFourCard({
  region,
  eliteFour,
  gymCount,
  badgeCount,
  onQuit,
}: EliteFourCardProps) {
  const actions = useGymActions();

  const regionLabel = regionLabels[region];

  const isUnlocked = gymCount > 0 && badgeCount === gymCount;

  const isBlocked = actions.isBattleOngoing || !!actions.eliteFour.running;

  function getStage() {
    const { activeRun } = eliteFour;

    return activeRun?.region === region ? activeRun.stage : undefined;
  }

  const stage = getStage();

  function getNote() {
    const { activeRun, isChampionBeaten, championPrize, members } = eliteFour;

    if (activeRun) {
      return `Finish or quit your ${regionLabels[activeRun.region]} Elite Four run first.`;
    }

    if (!isChampionBeaten) return undefined;

    const champion = members.find(({ role }) => role === 'champion');

    return `You earned ${formatMoney(championPrize)} for beating ${champion?.fullName} the first time. Later wins pay no prize.`;
  }

  const note = getNote();

  return (
    <Card
      className="gap-4 px-6"
      data-test="elite-four-card"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-lg font-semibold">{regionLabel} Elite Four</h2>
          {isUnlocked && (
            <p className="text-sm text-muted-foreground">
              Four battles, then the Champion, in order, with your party in
              party order. Your party is healed after each battle. Losing or
              forfeiting ends the run. Beating the Champion the first time pays{' '}
              {formatMoney(eliteFour.championPrize)}.
            </p>
          )}
        </div>
        {eliteFour.isChampionBeaten && (
          <Badge
            className="shrink-0 border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500 dark:bg-amber-950 dark:text-amber-300"
            variant="outline"
            data-test="elite-four-card__champion-indicator"
          >
            Champion ✓
          </Badge>
        )}
      </div>
      {isUnlocked ? (
        <>
          <EliteFourMembers
            members={eliteFour.members}
            stage={stage}
          />
          <div className="flex flex-wrap items-center gap-2">
            {stage ? (
              <>
                <AppButton
                  type="button"
                  data-test="elite-four-card__continue-button"
                  loading={actions.eliteFour.running === 'continue'}
                  disabled={isBlocked}
                  onClick={actions.continueEliteFour}
                >
                  Continue: battle {eliteFour.members[stage - 1]?.name}
                </AppButton>
                <EliteFourQuitDialog
                  run={actions.eliteFour}
                  region={region}
                  firstMemberName={eliteFour.members[0]!.name}
                  disabled={actions.isBattleOngoing}
                  onQuit={() => onQuit()}
                />
              </>
            ) : (
              <>
                <AppButton
                  type="button"
                  data-test="elite-four-card__start-button"
                  variant={eliteFour.isChampionBeaten ? 'outline' : 'default'}
                  loading={actions.eliteFour.running === 'start'}
                  disabled={isBlocked || !!eliteFour.activeRun}
                  onClick={actions.startEliteFour}
                >
                  {eliteFour.isChampionBeaten
                    ? 'Challenge again'
                    : 'Start the Elite Four'}
                </AppButton>
                {note ? (
                  <span className="text-sm text-muted-foreground">{note}</span>
                ) : null}
              </>
            )}
          </div>
        </>
      ) : (
        <p
          className="flex items-center gap-3 text-sm text-muted-foreground"
          data-test="elite-four-card__locked-indicator"
        >
          <IconLock className="size-5 shrink-0" /> Earn all {gymCount}{' '}
          {regionLabel} badges to challenge the Elite Four.{' '}
          {gymCount - badgeCount} to go.
        </p>
      )}
    </Card>
  );
}
