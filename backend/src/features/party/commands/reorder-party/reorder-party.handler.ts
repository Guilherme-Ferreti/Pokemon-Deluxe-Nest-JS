import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { haveSameIds } from '../../../../common/utils/have-same-ids.js';
import type { Database } from '../../../../database/types.js';
import { PartyOrderMismatchException } from '../../exceptions/party-order-mismatch.exception.js';
import { PartyService } from '../../services/party.service.js';
import { ReorderPartyCommand } from './reorder-party.command.js';

@CommandHandler(ReorderPartyCommand)
export class ReorderPartyHandler implements ICommandHandler<ReorderPartyCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly partyService: PartyService,
  ) {}

  async execute({ userId, pokemonIds }: ReorderPartyCommand) {
    await this.db.transaction(async (tx) => {
      const memberIds = await this.partyService.lockMemberIdsOutsideBattle(
        tx,
        userId,
      );

      if (!haveSameIds(pokemonIds, memberIds)) {
        throw new PartyOrderMismatchException();
      }

      for (const [index, pokemonId] of pokemonIds.entries()) {
        await this.partyService.setPosition(tx, pokemonId, index + 1);
      }
    });
  }
}
