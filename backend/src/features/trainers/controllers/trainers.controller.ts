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
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import { uuidParamPipe } from '../../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { listTrainersResponseSchema } from '../schemas/responses/list-trainers-response.schema.js';
import { ChallengeTrainerCommand } from '../commands/challenge-trainer/challenge-trainer.command.js';
import { ListTrainersQuery } from '../queries/list-trainers/list-trainers.query.js';

@Controller('trainers')
export class TrainersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listTrainersResponseSchema })
  listTrainers(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new ListTrainersQuery(user.id));
  }

  @Post(':trainerId/challenge')
  @HttpCode(HttpStatus.NO_CONTENT)
  async challengeTrainer(
    @CurrentUser() user: AuthUser,
    @Param('trainerId', uuidParamPipe) trainerId: string,
  ) {
    await this.commandBus.execute(
      new ChallengeTrainerCommand(user.id, trainerId),
    );
  }
}
