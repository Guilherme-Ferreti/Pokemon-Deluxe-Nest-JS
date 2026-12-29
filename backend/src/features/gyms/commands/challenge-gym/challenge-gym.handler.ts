import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { BattleType } from '../../../../common/types/battle-type.enum.js';
import { TrainerRole } from '../../../../common/types/trainer-role.enum.js';
import type { Database } from '../../../../database/types.js';
import { BattleStartTrainerService } from '../../../battle/services/battle-start-trainer.service.js';
import { TrainersOpponentService } from '../../../trainers/services/trainers-opponent.service.js';
import { GymTeamTooBigException } from '../../exceptions/gym-team-too-big.exception.js';
import { NotAGymLeaderException } from '../../exceptions/not-a-gym-leader.exception.js';
import { ChallengeGymCommand } from './challenge-gym.command.js';

@CommandHandler(ChallengeGymCommand)
export class ChallengeGymHandler implements ICommandHandler<ChallengeGymCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly trainersOpponentService: TrainersOpponentService,
    private readonly battleStartTrainerService: BattleStartTrainerService,
  ) {}

  async execute({ userId, leaderId, pokemonIds }: ChallengeGymCommand) {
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
