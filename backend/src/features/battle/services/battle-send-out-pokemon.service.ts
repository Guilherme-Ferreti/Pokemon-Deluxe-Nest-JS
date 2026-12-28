import { Injectable } from '@nestjs/common';
import { sendOut } from '../engine/send-out.js';
import { BattleService } from './battle.service.js';

@Injectable()
export class BattleSendOutPokemonService {
  constructor(private readonly battleService: BattleService) {}

  async sendOutPokemon(userId: string, combatantIndex: number) {
    await this.battleService.play(userId, (turn) =>
      sendOut(turn, combatantIndex),
    );
  }
}
