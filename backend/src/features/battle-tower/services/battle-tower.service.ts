import { Injectable } from '@nestjs/common';
import type { Transaction } from '../../../database/types.js';
import { OngoingBattleService } from '../../battle/services/ongoing-battle.service.js';
import { TowerRunService } from '../../battle/services/tower-run.service.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { TowerBattleOngoingException } from '../exceptions/tower-battle-ongoing.exception.js';
import { TowerRunNotActiveException } from '../exceptions/tower-run-not-active.exception.js';

@Injectable()
export class BattleTowerService {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly ongoingBattleService: OngoingBattleService,
    private readonly towerRunService: TowerRunService,
  ) {}

  async lockActiveRun(tx: Transaction, userId: string) {
    await this.pokemonService.lockOwner(tx, userId);

    const run = await this.towerRunService.findActiveRun(tx, userId);

    if (!run) throw new TowerRunNotActiveException();

    return run;
  }

  async lockActiveRunOutsideBattle(tx: Transaction, userId: string) {
    const run = await this.lockActiveRun(tx, userId);
    const ongoingId = await this.ongoingBattleService.findOngoingBattleId(
      tx,
      userId,
    );

    if (ongoingId && ongoingId === run.battleId) {
      throw new TowerBattleOngoingException();
    }

    return run;
  }
}
