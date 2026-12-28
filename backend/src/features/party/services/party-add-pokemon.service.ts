import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import gameConfig from '../../../config/game.config.js';
import type { Database } from '../../../database/types.js';
import { PartyFullException } from '../exceptions/party-full.exception.js';
import { PartyService } from './party.service.js';

@Injectable()
export class PartyAddPokemonService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly partyService: PartyService,
  ) {}

  async addPokemon(userId: string, pokemonId: string) {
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
