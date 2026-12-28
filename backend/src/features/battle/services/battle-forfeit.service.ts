import { Injectable } from '@nestjs/common';
import { forfeit } from '../engine/forfeit.js';
import { BattleService } from './battle.service.js';

@Injectable()
export class BattleForfeitService {
  constructor(private readonly battleService: BattleService) {}

  async forfeitBattle(userId: string) {
    await this.battleService.play(userId, (turn) => forfeit(turn));
  }
}
