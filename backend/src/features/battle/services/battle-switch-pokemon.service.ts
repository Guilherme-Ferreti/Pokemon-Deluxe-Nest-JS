import { Injectable } from '@nestjs/common';
import { playSwitch } from '../engine/play-turn.js';
import { BattleService } from './battle.service.js';

@Injectable()
export class BattleSwitchPokemonService {
  constructor(private readonly battleService: BattleService) {}

  async switchPokemon(userId: string, combatantIndex: number) {
    await this.battleService.play(userId, (turn) =>
      playSwitch(turn, combatantIndex),
    );
  }
}
