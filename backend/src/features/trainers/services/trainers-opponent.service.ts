import { Injectable } from '@nestjs/common';
import type { Region } from '../../../common/types/region.enum.js';
import type { TrainerRole } from '../../../common/types/trainer-role.enum.js';
import type { Database, Transaction } from '../../../database/types.js';
import { displayTrainerName } from '../../pokemon/mechanics/appearance.js';

interface TrainerFilter {
  id?: string;
  region?: Region;
  role?: TrainerRole;
  position?: number;
}

@Injectable()
export class TrainersOpponentService {
  /** Finds a trainer with a team, ready to start a battle against. */
  async findOpponent(db: Database | Transaction, filter: TrainerFilter) {
    const found = await db.query.trainers.findFirst({
      columns: {
        id: true,
        name: true,
        trainerClass: true,
        role: true,
        payout: true,
      },
      with: {
        team: {
          columns: { level: true, boost: true, gender: true, isShiny: true },
          with: {
            species: { columns: { id: true, name: true, types: true } },
            moves: { columns: { moveId: true }, orderBy: { slot: 'asc' } },
          },
          orderBy: { position: 'asc' },
        },
      },
      where: { ...filter, team: true },
    });

    if (!found) return null;

    const { id, role, payout, team } = found;

    return {
      role,
      trainer: { id, name: displayTrainerName(found), payout },
      team: team.map(({ moves, ...member }) => ({
        ...member,
        moveIds: moves.map(({ moveId }) => moveId),
      })),
    };
  }
}
