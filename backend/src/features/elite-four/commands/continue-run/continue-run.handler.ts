import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../../database/types.js';
import { EliteFourService } from '../../services/elite-four.service.js';
import { ContinueRunCommand } from './continue-run.command.js';

@CommandHandler(ContinueRunCommand)
export class ContinueRunHandler implements ICommandHandler<ContinueRunCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly eliteFourService: EliteFourService,
  ) {}

  async execute({ userId }: ContinueRunCommand) {
    await this.db.transaction(async (tx) => {
      const run = await this.eliteFourService.lockActiveRun(tx, userId);

      await this.eliteFourService.startNextBattle(tx, run);
    });
  }
}
