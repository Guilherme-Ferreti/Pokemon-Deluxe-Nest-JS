import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { uuidParamPipe } from '../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { listTrainersResponseSchema } from './schemas/list-trainers-response.schema.js';
import { TrainersChallengeService } from './services/trainers-challenge.service.js';
import { TrainersListService } from './services/trainers-list.service.js';

@Controller('trainers')
export class TrainersController {
  constructor(
    private readonly trainersListService: TrainersListService,
    private readonly trainersChallengeService: TrainersChallengeService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listTrainersResponseSchema })
  listTrainers(@CurrentUser() user: AuthUser) {
    return this.trainersListService.listTrainers(user.id);
  }

  @Post(':trainerId/challenge')
  @HttpCode(HttpStatus.NO_CONTENT)
  async challengeTrainer(
    @CurrentUser() user: AuthUser,
    @Param('trainerId', uuidParamPipe) trainerId: string,
  ) {
    await this.trainersChallengeService.challengeTrainer(user.id, trainerId);
  }
}
