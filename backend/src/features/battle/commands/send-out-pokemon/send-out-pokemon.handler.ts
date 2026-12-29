import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { sendOut } from '../../engine/send-out.js';
import { BattleService } from '../../services/battle.service.js';
import { SendOutPokemonCommand } from './send-out-pokemon.command.js';

@CommandHandler(SendOutPokemonCommand)
export class SendOutPokemonHandler implements ICommandHandler<SendOutPokemonCommand> {
  constructor(private readonly battleService: BattleService) {}

  async execute({ userId, combatantIndex }: SendOutPokemonCommand) {
    await this.battleService.play(userId, (turn) =>
      sendOut(turn, combatantIndex),
    );
  }
}
