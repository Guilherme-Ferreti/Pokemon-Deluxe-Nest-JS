import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../../database/types.js';
import { PartyService } from '../../services/party.service.js';
import { SwapPokemonCommand } from './swap-pokemon.command.js';

@CommandHandler(SwapPokemonCommand)
export class SwapPokemonHandler implements ICommandHandler<SwapPokemonCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly partyService: PartyService,
  ) {}

  async execute({
    userId,
    input: { joiningPokemonId, leavingPokemonId },
  }: SwapPokemonCommand) {
    await this.db.transaction(async (tx) => {
      await this.partyService.lockMemberIdsOutsideBattle(tx, userId);

      const joining = await this.partyService.getJoiningPokemon(
        tx,
        userId,
        joiningPokemonId,
      );
      const leaving = await this.partyService.getLeavingPokemon(
        tx,
        userId,
        leavingPokemonId,
      );

      await this.partyService.setPosition(tx, leaving.id, null);
      await this.partyService.setPosition(
        tx,
        joining.id,
        leaving.partyPosition,
      );
    });
  }
}
