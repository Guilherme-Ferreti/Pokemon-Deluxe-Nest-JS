import { useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import { AppChoiceCard } from '@/shared/components/form/AppChoiceCard';
import { MoveNameLabel } from '@/shared/components/game/MoveNameLabel';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { useBattleActions } from '../../hooks/useBattleActions';
import type { BattleMove } from '../../types/battle';

type MovesCardProps = {
  moves: BattleMove[];
  className?: string;
};

export function MovesCard({ moves, className }: MovesCardProps) {
  const actions = useBattleActions();

  const [moveSlot, setMoveSlot] = useState('1');

  return (
    <Card
      className={className}
      data-test="moves-card"
    >
      <CardHeader>
        <CardTitle>Choose a move</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <RadioGroup
          className="grid grid-cols-1 gap-2 @md:grid-cols-2"
          value={moveSlot}
          onValueChange={setMoveSlot}
          aria-label="Choose a move"
          disabled={!!actions.running}
        >
          {moves.map((move) => (
            <AppChoiceCard
              key={move.id}
              data-test={`moves-card__move-${move.slot}-radio`}
              value={String(move.slot)}
            >
              <span className="flex min-w-0 flex-1 flex-col items-start gap-2">
                <MoveNameLabel
                  className="text-sm font-semibold"
                  name={move.name}
                  isZMove={move.isZMove}
                  isDynamaxMove={move.isDynamaxMove}
                />
                <PokemonTypeBadges types={[move.type]} />
              </span>
            </AppChoiceCard>
          ))}
        </RadioGroup>
        <AppButton
          className="self-end"
          type="button"
          data-test="moves-card__attack-button"
          loading={actions.running === 'turn'}
          disabled={!!actions.running}
          onClick={() => actions.attack(Number(moveSlot))}
        >
          Attack
        </AppButton>
      </CardContent>
    </Card>
  );
}
