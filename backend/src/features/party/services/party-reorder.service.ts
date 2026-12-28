import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../database/types.js';
import { PartyOrderMismatchException } from '../exceptions/party-order-mismatch.exception.js';
import { PartyService } from './party.service.js';

@Injectable()
export class PartyReorderService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly partyService: PartyService,
  ) {}

  async reorderParty(userId: string, pokemonIds: string[]) {
    await this.db.transaction(async (tx) => {
      const memberIds = await this.partyService.lockMemberIds(tx, userId);

      if (!this.haveSameIds(pokemonIds, memberIds)) {
        throw new PartyOrderMismatchException();
      }

      for (const [index, pokemonId] of pokemonIds.entries()) {
        await this.partyService.setPosition(tx, pokemonId, index + 1);
      }
    });
  }

  private haveSameIds(pokemonIds: string[], memberIds: string[]) {
    const ids = new Set(pokemonIds);

    return (
      pokemonIds.length === memberIds.length &&
      memberIds.every((id) => ids.has(id))
    );
  }
}
