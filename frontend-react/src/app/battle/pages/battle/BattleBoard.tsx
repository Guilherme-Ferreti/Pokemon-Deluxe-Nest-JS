import { useRef } from 'react';
import {
  BattleLayoutContext,
  useMeasuredBattleLayout,
} from '../../hooks/useBattleLayout';
import type { Battle } from '../../types/battle';
import { BattleHeader } from './BattleHeader';
import { BattleLogCard } from './BattleLogCard';
import { BattleOptionsCard } from './BattleOptionsCard';
import { BattleResultCard } from './BattleResultCard';
import { BattleTeamRail } from './BattleTeamRail';
import { BattlefieldCard } from './BattlefieldCard';
import { MovesCard } from './MovesCard';
import { OpponentTeamRail } from './OpponentTeamRail';
import { PokemonFaintedCard } from './PokemonFaintedCard';
import { SendOutSheet } from './SendOutSheet';
import { cn } from '@/shared/lib/utils';

type BattleBoardProps = {
  battle: Battle;
};

/** On phones the cards of all the columns are ordered together. */
const COLUMN =
  'contents @5xl/main-content:flex @5xl/main-content:min-w-0 @5xl/main-content:flex-col @5xl/main-content:gap-4';

export function BattleBoard({ battle }: BattleBoardProps) {
  const gridRef = useRef<HTMLDivElement>(null);

  const layout = useMeasuredBattleLayout(gridRef);

  const activeIndex = battle.team.findIndex(({ isActive }) => isActive);

  const active = battle.team[activeIndex]!;

  return (
    <BattleLayoutContext value={layout}>
      <BattleHeader battle={battle} />
      <div
        className="grid grid-cols-1 gap-4 @5xl/main-content:grid-cols-[18rem_minmax(0,1fr)_18rem] @5xl/main-content:items-start"
        ref={gridRef}
      >
        <div className={cn(COLUMN, '@5xl/main-content:col-start-1')}>
          <BattleTeamRail
            className="order-4 @5xl/main-content:order-0"
            battle={battle}
          />
        </div>
        <div className={cn(COLUMN, '@5xl/main-content:col-start-2')}>
          <BattlefieldCard
            className="order-1 @5xl/main-content:order-0"
            battle={battle}
            active={active}
          />
          {battle.status === 'ongoing' ? (
            <>
              {battle.isAwaitingSendOut ? (
                <PokemonFaintedCard
                  className="order-3 @5xl/main-content:order-0"
                  pokemonName={active.name}
                />
              ) : (
                <MovesCard
                  className="order-3 @5xl/main-content:order-0"
                  key={activeIndex}
                  moves={active.moves}
                />
              )}
              <BattleOptionsCard
                className="order-6 @5xl/main-content:order-0"
                battle={battle}
              />
            </>
          ) : (
            <BattleResultCard
              className="order-2 @5xl/main-content:order-0"
              battle={battle}
              status={battle.status}
            />
          )}
        </div>
        <div className={cn(COLUMN, '@5xl/main-content:col-start-3')}>
          {battle.trainer ? (
            <OpponentTeamRail
              className="order-5 @5xl/main-content:order-0"
              trainerName={battle.trainer.shortName}
              team={battle.opponentTeam}
              type={battle.type}
            />
          ) : null}
          <BattleLogCard
            className="order-7 @5xl/main-content:order-0"
            log={battle.log}
          />
        </div>
      </div>
      <SendOutSheet
        open={battle.isAwaitingSendOut && layout.isPhone}
        team={battle.team}
        faintedName={active.name}
      />
    </BattleLayoutContext>
  );
}
