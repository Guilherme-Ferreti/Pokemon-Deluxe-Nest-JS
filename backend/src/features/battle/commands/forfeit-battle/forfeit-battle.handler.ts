import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { forfeit } from '../../engine/forfeit.js';
import { BattleService } from '../../services/battle.service.js';
import { ForfeitBattleCommand } from './forfeit-battle.command.js';

@CommandHandler(ForfeitBattleCommand)
export class ForfeitBattleHandler implements ICommandHandler<ForfeitBattleCommand> {
  constructor(private readonly battleService: BattleService) {}

  async execute({ userId }: ForfeitBattleCommand) {
    await this.battleService.play(userId, (turn) => forfeit(turn));
  }
}
