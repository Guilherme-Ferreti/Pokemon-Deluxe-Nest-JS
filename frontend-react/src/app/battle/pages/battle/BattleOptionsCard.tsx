import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import type { Battle } from '../../types/battle';
import { BattleRunDialog } from './BattleRunDialog';
import { BattleThrowBallDialog } from './BattleThrowBallDialog';

type BattleOptionsCardProps = {
  battle: Battle;
  className?: string;
};

export function BattleOptionsCard({
  battle,
  className,
}: BattleOptionsCardProps) {
  return (
    <Card
      className={className}
      data-test="battle-options-card"
    >
      <CardHeader>
        <CardTitle>More options</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {battle.type === 'wild' && <BattleThrowBallDialog battle={battle} />}
        <BattleRunDialog battle={battle} />
      </CardContent>
    </Card>
  );
}
