import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { playMove } from '../../engine/play-turn.js';
import { BattleService } from '../../services/battle.service.js';
import { TakeTurnCommand } from './take-turn.command.js';

@CommandHandler(TakeTurnCommand)
export class TakeTurnHandler implements ICommandHandler<TakeTurnCommand> {
  constructor(private readonly battleService: BattleService) {}

  async execute({ userId, moveSlot }: TakeTurnCommand) {
    await this.battleService.play(userId, (turn) => playMove(turn, moveSlot));
  }
}
