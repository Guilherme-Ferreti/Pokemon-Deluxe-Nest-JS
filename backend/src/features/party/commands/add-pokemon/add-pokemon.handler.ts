import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import gameConfig from '../../../../config/game.config.js';
import type { Database } from '../../../../database/types.js';
import { PartyFullException } from '../../exceptions/party-full.exception.js';
import { PartyService } from '../../services/party.service.js';
import { AddPokemonCommand } from './add-pokemon.command.js';

@CommandHandler(AddPokemonCommand)
export class AddPokemonHandler implements ICommandHandler<AddPokemonCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly partyService: PartyService,
  ) {}

  async execute({ userId, pokemonId }: AddPokemonCommand) {
    await this.db.transaction(async (tx) => {
      const memberIds = await this.partyService.lockMemberIdsOutsideBattle(
        tx,
        userId,
      );
      const joining = await this.partyService.getJoiningPokemon(
        tx,
        userId,
        pokemonId,
      );

      if (memberIds.length >= this.game.user.maxPartySize) {
        throw new PartyFullException();
      }

      await this.partyService.setPosition(tx, joining.id, memberIds.length + 1);
    });
  }
}
