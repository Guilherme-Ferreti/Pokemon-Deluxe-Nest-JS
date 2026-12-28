import { Injectable, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { userMissions } from '../../../database/schemas/user-missions.schema.js';
import type { Transaction } from '../../../database/types.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';

@Injectable()
export class MissionsService {
  constructor(private readonly pokemonService: PokemonService) {}

  /** Missions only change while their player is locked. */
  async lockMission(tx: Transaction, userId: string, missionId: string) {
    await this.pokemonService.lockOwner(tx, userId);

    const [mission] = await tx
      .select()
      .from(userMissions)
      .where(
        and(eq(userMissions.id, missionId), eq(userMissions.userId, userId)),
      );

    if (!mission) throw new NotFoundException('Mission not found.');

    return mission;
  }
}
