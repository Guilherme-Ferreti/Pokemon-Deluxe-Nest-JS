import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../../database/types.js';
import { PartyCannotBeEmptyException } from '../../exceptions/party-cannot-be-empty.exception.js';
import { PartyService } from '../../services/party.service.js';
import { RemovePokemonCommand } from './remove-pokemon.command.js';

@CommandHandler(RemovePokemonCommand)
export class RemovePokemonHandler implements ICommandHandler<RemovePokemonCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly partyService: PartyService,
  ) {}

  async execute({ userId, pokemonId }: RemovePokemonCommand) {
    await this.db.transaction(async (tx) => {
      const memberIds = await this.partyService.lockMemberIdsOutsideBattle(
        tx,
        userId,
      );
      const leaving = await this.partyService.getLeavingPokemon(
        tx,
        userId,
        pokemonId,
      );

      if (memberIds.length <= 1) throw new PartyCannotBeEmptyException();

      await this.partyService.setPosition(tx, leaving.id, null);
      await this.partyService.closeGap(tx, userId, leaving.partyPosition);
    });
  }
}
