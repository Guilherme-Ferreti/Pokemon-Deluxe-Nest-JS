import { Injectable } from '@nestjs/common';
import { playMove } from '../engine/play-turn.js';
import { BattleService } from './battle.service.js';

@Injectable()
export class BattleTakeTurnService {
  constructor(private readonly battleService: BattleService) {}

  async takeTurn(userId: string, moveSlot: number) {
    await this.battleService.play(userId, (turn) => playMove(turn, moveSlot));
  }
}
