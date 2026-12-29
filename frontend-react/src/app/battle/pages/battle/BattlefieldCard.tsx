import { SpeciesSprite } from '@/shared/components/game/SpeciesSprite';
import { Card, CardContent } from '@/shared/components/ui/card';
import { cn } from '@/shared/lib/utils';
import type { Battle, BattleTeamMember } from '../../types/battle';
import { BattleSceneBackground } from './BattleSceneBackground';
import { BattlefieldCombatantCard } from './BattlefieldCombatantCard';

type BattlefieldCardProps = {
  battle: Battle;
  active: BattleTeamMember;
  className?: string;
};

const SIDE = 'flex flex-col gap-2.5 @sm/battlefield:flex-row';

const SPRITE = 'transition-opacity duration-400 motion-reduce:transition-none';

export function BattlefieldCard({
  battle,
  active,
  className,
}: BattlefieldCardProps) {
  return (
    <Card
      className={cn(
        '@container/battlefield relative overflow-hidden',
        className,
      )}
      data-test="battlefield-card"
      aria-label="Battlefield"
    >
      <BattleSceneBackground type={battle.type} />
      <CardContent className="relative flex flex-col gap-1 px-3 @sm/battlefield:px-6">
        <div
          className={cn(
            SIDE,
            'items-end @sm/battlefield:items-start @sm/battlefield:justify-end',
          )}
        >
          <BattlefieldCombatantCard
            data-test="battlefield-card__opponent"
            pokemon={battle.opponent}
          />
          <SpeciesSprite
            className={cn(SPRITE, 'size-20 @sm/battlefield:size-28', {
              'opacity-35':
                battle.status !== 'ongoing' || battle.opponent.isFainted,
            })}
            url={battle.opponent.sprite}
            name={battle.opponent.name}
          />
        </div>
        <div
          className={cn(
            SIDE,
            '@sm/battlefield:items-end @sm/battlefield:justify-start',
          )}
        >
          <SpeciesSprite
            className={cn(SPRITE, 'size-22 @sm/battlefield:size-32', {
              'opacity-35': active.isFainted,
            })}
            url={active.sprite}
            name={active.name}
          />
          <BattlefieldCombatantCard
            data-test="battlefield-card__player"
            pokemon={active}
          />
        </div>
      </CardContent>
    </Card>
  );
}
