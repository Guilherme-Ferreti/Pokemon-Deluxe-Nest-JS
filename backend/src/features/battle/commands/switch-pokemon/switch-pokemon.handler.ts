import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { playSwitch } from '../../engine/play-turn.js';
import { BattleService } from '../../services/battle.service.js';
import { SwitchPokemonCommand } from './switch-pokemon.command.js';

@CommandHandler(SwitchPokemonCommand)
export class SwitchPokemonHandler implements ICommandHandler<SwitchPokemonCommand> {
  constructor(private readonly battleService: BattleService) {}

  async execute({ userId, combatantIndex }: SwitchPokemonCommand) {
    await this.battleService.play(userId, (turn) =>
      playSwitch(turn, combatantIndex),
    );
  }
}
