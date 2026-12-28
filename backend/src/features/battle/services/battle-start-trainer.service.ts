import { Injectable } from '@nestjs/common';
import type {
  BattleState,
  Combatant,
} from '../../../common/schemas/battle-state.schema.js';
import type { Area } from '../../../common/types/area.enum.js';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import type { Transaction } from '../../../database/types.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';
import { BattleStartService, type Opponent } from './battle-start.service.js';

interface TrainerBattleSetup {
  type?: BattleType;
  trainer: NonNullable<BattleState['trainer']>;
  team: Opponent[];
  area?: Area | null;
  pokemonIds?: string[];
  combatants?: Combatant[];
  healsAfter?: boolean;
}

@Injectable()
export class BattleStartTrainerService {
  constructor(private readonly battleStartService: BattleStartService) {}

  async startTrainerBattle(
    tx: Transaction,
    userId: string,
    {
      type = BattleType.Trainer,
      trainer,
      team,
      area = null,
      ...playerTeam
    }: TrainerBattleSetup,
  ) {
    const [first] = team;
    const firstName = displayName(first.species.name, first.isShiny);

    return this.battleStartService.startBattle(tx, userId, {
      type,
      ...playerTeam,
      opponents: team,
      log: [
        { kind: BattleLogKind.Info, text: `${trainer.name} wants to battle!` },
        {
          kind: BattleLogKind.Event,
          text: `${trainer.name} sent out ${firstName}!`,
        },
      ],
      area,
      trainer,
    });
  }
}
