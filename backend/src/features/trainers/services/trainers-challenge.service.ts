import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { TrainerRole } from '../../../common/types/trainer-role.enum.js';
import type { Database } from '../../../database/types.js';
import { BattleStartTrainerService } from '../../battle/services/battle-start-trainer.service.js';
import { displayTrainerName } from '../../pokemon/mechanics/appearance.js';
import { TrainerNotChallengeableException } from '../exceptions/trainer-not-challengeable.exception.js';

@Injectable()
export class TrainersChallengeService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly battleStartTrainerService: BattleStartTrainerService,
  ) {}

  async challengeTrainer(userId: string, trainerId: string) {
    const { role, team, ...trainer } = await this.getTrainer(trainerId);

    if (role !== TrainerRole.Trainer) {
      throw new TrainerNotChallengeableException();
    }

    await this.db.transaction((tx) =>
      this.battleStartTrainerService.startTrainerBattle(
        tx,
        userId,
        {
          id: trainer.id,
          name: displayTrainerName(trainer),
          payout: trainer.payout,
        },
        team.map(({ moves, ...member }) => ({
          ...member,
          moveIds: moves.map(({ moveId }) => moveId),
        })),
      ),
    );
  }

  private async getTrainer(trainerId: string) {
    const trainer = await this.db.query.trainers.findFirst({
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
      where: { id: trainerId, team: true },
    });

    if (!trainer) throw new NotFoundException('Trainer not found.');

    return trainer;
  }
}
