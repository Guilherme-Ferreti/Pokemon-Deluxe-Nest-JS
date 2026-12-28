import { Injectable } from '@nestjs/common';
import type { Transaction } from '../../../database/types.js';
import { BattleOngoingService } from '../../battle/services/battle-ongoing.service.js';
import { BattleTowerRunService } from '../../battle/services/battle-tower-run.service.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { TowerBattleOngoingException } from '../exceptions/tower-battle-ongoing.exception.js';
import { TowerRunNotActiveException } from '../exceptions/tower-run-not-active.exception.js';

@Injectable()
export class BattleTowerService {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly battleOngoingService: BattleOngoingService,
    private readonly battleTowerRunService: BattleTowerRunService,
  ) {}

  async lockActiveRun(tx: Transaction, userId: string) {
    await this.pokemonService.lockOwner(tx, userId);

    const run = await this.battleTowerRunService.findActiveRun(tx, userId);

    if (!run) throw new TowerRunNotActiveException();

    return run;
  }

  async lockActiveRunOutsideBattle(tx: Transaction, userId: string) {
    const run = await this.lockActiveRun(tx, userId);
    const ongoingId = await this.battleOngoingService.findOngoingBattleId(
      tx,
      userId,
    );

    if (ongoingId && ongoingId === run.battleId) {
      throw new TowerBattleOngoingException();
    }

    return run;
  }
}
