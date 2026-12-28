import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../database/types.js';
import type { SwapPokemonInput } from '../schemas/swap-pokemon-input.schema.js';
import { PartyService } from './party.service.js';

@Injectable()
export class PartySwapPokemonService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly partyService: PartyService,
  ) {}

  async swapPokemon(
    userId: string,
    { joiningPokemonId, leavingPokemonId }: SwapPokemonInput,
  ) {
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
