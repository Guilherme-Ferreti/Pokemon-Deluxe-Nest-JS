import { Link } from 'react-router';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { routes } from '@/shared/lib/routes';

type BattleInProgressNoticeProps = {
  description: string;
};

export function BattleInProgressNotice({
  description,
}: BattleInProgressNoticeProps) {
  return (
    <Card
      className="flex-row flex-wrap items-center justify-between gap-3 px-4 py-3"
      role="status"
      data-test="battle-in-progress-notice"
    >
      <p className="text-sm">
        <span className="font-semibold">You're in a battle.</span>
        <span className="text-muted-foreground">{` ${description}`}</span>
      </p>
      <Button asChild>
        <Link
          data-test="battle-in-progress-notice__battle-link"
          to={routes.battle()}
        >
          Return to battle
        </Link>
      </Button>
    </Card>
  );
}
