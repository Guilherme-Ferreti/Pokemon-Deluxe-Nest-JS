import { useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { cn } from '@/shared/lib/utils';
import { useBattleActions } from '../../hooks/useBattleActions';
import type { Battle } from '../../types/battle';
import { BattleTeamRadioGroup } from './BattleTeamRadioGroup';
import { PokemonDetailsButton } from './PokemonDetailsButton';
import { TeamRailGroup } from './TeamRailGroup';
import { TeamRailMemberBody } from './TeamRailMemberBody';

type BattleTeamRailProps = {
  battle: Battle;
  className?: string;
};

export function BattleTeamRail({ battle, className }: BattleTeamRailProps) {
  const actions = useBattleActions();

  const [combatantIndex, setCombatantIndex] = useState<string | null>(null);

  const isOngoing = battle.status === 'ongoing';

  const active = battle.team.find(({ isActive }) => isActive)!;

  async function choosePokemon() {
    const index = Number(combatantIndex);

    await (battle.isAwaitingSendOut
      ? actions.sendOutPokemon(index)
      : actions.switchPokemon(index));

    setCombatantIndex(null);
  }

  return (
    <Card
      className={className}
      data-test="battle-team-rail"
    >
      <CardHeader>
        <CardTitle>Your team</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <TeamRailGroup heading="In battle">
          <div
            className="flex items-center gap-2 rounded-lg border border-border bg-card py-2 pr-2.5 pl-2"
            data-test="battle-team-rail__active-pokemon"
          >
            <PokemonDetailsButton pokemon={active} />
            <TeamRailMemberBody
              className={cn(active.isFainted && 'opacity-50')}
              pokemon={active}
            />
          </div>
        </TeamRailGroup>
        {battle.team.length > 1 && (
          <TeamRailGroup heading="Bench">
            <BattleTeamRadioGroup
              value={combatantIndex}
              onValueChange={setCombatantIndex}
              hasDetailsButtons
              team={battle.team}
              disabled={!isOngoing || !!actions.running}
            />
          </TeamRailGroup>
        )}
        {isOngoing && battle.team.length > 1 && (
          <AppButton
            className="self-end"
            type="button"
            size="lg"
            data-test="battle-team-rail__choose-button"
            variant={battle.isAwaitingSendOut ? 'default' : 'outline'}
            loading={
              actions.running === 'send-out' || actions.running === 'switch'
            }
            disabled={!!actions.running || combatantIndex === null}
            onClick={choosePokemon}
          >
            {battle.isAwaitingSendOut ? 'Send out' : 'Switch'}
          </AppButton>
        )}
      </CardContent>
    </Card>
  );
}
