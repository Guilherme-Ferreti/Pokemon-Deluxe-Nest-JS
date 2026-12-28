import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import { TrainerRole } from '../../../common/types/trainer-role.enum.js';
import type { Database } from '../../../database/types.js';
import { BattleStartTrainerService } from '../../battle/services/battle-start-trainer.service.js';
import { TrainersOpponentService } from '../../trainers/services/trainers-opponent.service.js';
import { GymTeamTooBigException } from '../exceptions/gym-team-too-big.exception.js';
import { NotAGymLeaderException } from '../exceptions/not-a-gym-leader.exception.js';

@Injectable()
export class GymsChallengeService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly trainersOpponentService: TrainersOpponentService,
    private readonly battleStartTrainerService: BattleStartTrainerService,
  ) {}

  async challengeGym(userId: string, leaderId: string, pokemonIds: string[]) {
    const leader = await this.trainersOpponentService.findOpponent(this.db, {
      id: leaderId,
    });

    if (!leader) throw new NotFoundException('Gym leader not found.');

    const { role, trainer, team } = leader;

    if (role !== TrainerRole.GymLeader) throw new NotAGymLeaderException();

    if (pokemonIds.length > team.length) {
      throw new GymTeamTooBigException(team.length);
    }

    await this.db.transaction((tx) =>
      this.battleStartTrainerService.startTrainerBattle(tx, userId, {
        type: BattleType.Gym,
        trainer,
        team,
        pokemonIds,
      }),
    );
  }
}
