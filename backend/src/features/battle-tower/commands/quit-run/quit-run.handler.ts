import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { BattleTowerRunService } from '../../../battle/services/battle-tower-run.service.js';
import { PokemonLevelledUpEvent } from '../../../pokemon/events/pokemon-levelled-up.event.js';
import { BattleTowerService } from '../../services/battle-tower.service.js';
import { QuitRunCommand } from './quit-run.command.js';

@CommandHandler(QuitRunCommand)
export class QuitRunHandler implements ICommandHandler<QuitRunCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly battleTowerService: BattleTowerService,
    private readonly battleTowerRunService: BattleTowerRunService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({ userId }: QuitRunCommand) {
    const team = await this.db.transaction(async (tx) => {
      const run = await this.battleTowerService.lockActiveRunOutsideBattle(
        tx,
        userId,
      );

      return this.battleTowerRunService.endRun(tx, run);
    });

    await this.eventsService.emit(
      ...team
        .flatMap(({ payment }) => payment ?? [])
        .filter(({ levelBefore, levelAfter }) => levelAfter > levelBefore)
        .map(
          ({ levelAfter }) => new PokemonLevelledUpEvent(userId, levelAfter),
        ),
    );
  }
}
