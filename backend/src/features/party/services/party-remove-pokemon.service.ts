import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../database/types.js';
import { PartyCannotBeEmptyException } from '../exceptions/party-cannot-be-empty.exception.js';
import { PartyService } from './party.service.js';

@Injectable()
export class PartyRemovePokemonService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly partyService: PartyService,
  ) {}

  async removePokemon(userId: string, pokemonId: string) {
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
