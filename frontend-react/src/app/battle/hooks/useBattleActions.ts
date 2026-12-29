import { createRequiredContext } from '@/shared/lib/required-context';

export type BattleAction =
  'turn' | 'switch' | 'send-out' | 'throw-ball' | 'forfeit';

/** Each action tells whether it was taken. One runs at a time. */
type BattleActions = {
  running: BattleAction | undefined;
  attack: (moveSlot: number) => Promise<boolean>;
  switchPokemon: (combatantIndex: number) => Promise<boolean>;
  sendOutPokemon: (combatantIndex: number) => Promise<boolean>;
  throwBall: (pokeballId: string) => Promise<boolean>;
  forfeit: () => Promise<boolean>;
  reload: () => Promise<void>;
};

export const [BattleActionsContext, useBattleActions] =
  createRequiredContext<BattleActions>('The battle is loaded by its page.');
