import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../database/types.js';
import { PartyService } from './party.service.js';

@Injectable()
export class PartySwapPokemonService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly partyService: PartyService,
  ) {}

  /** The joining Pokémon takes the place of the leaving one. */
  async swapPokemon(userId: string, joiningId: string, leavingId: string) {
    await this.db.transaction(async (tx) => {
      await this.partyService.lockMemberIds(tx, userId);

      const joining = await this.partyService.getJoiningPokemon(
        tx,
        userId,
        joiningId,
      );
      const leaving = await this.partyService.getLeavingPokemon(
        tx,
        userId,
        leavingId,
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
