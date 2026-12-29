import { IconSwords } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { routes } from '@/shared/lib/routes';

export function BattleInProgressEmptyState() {
  return (
    <Card className="py-0">
      <AppEmptyState
        title="You're in a battle"
        description="Finish your battle before exploring again."
        data-test="battle-in-progress-empty-state"
        icon={IconSwords}
      >
        <Button
          asChild
          size="lg"
        >
          <Link to={routes.battle()}>Return to battle</Link>
        </Button>
      </AppEmptyState>
    </Card>
  );
}
