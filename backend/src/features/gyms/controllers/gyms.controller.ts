import {
  Body,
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
import { regionPipe } from '../../../common/pipes/region.pipe.js';
import { uuidParamPipe } from '../../../common/pipes/uuid-param.pipe.js';
import type { Region } from '../../../common/types/region.enum.js';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import {
  challengeGymInputSchema,
  type ChallengeGymInput,
} from '../schemas/inputs/challenge-gym-input.schema.js';
import { getRegionResponseSchema } from '../schemas/responses/get-region-response.schema.js';
import { ChallengeGymCommand } from '../commands/challenge-gym/challenge-gym.command.js';
import { GetRegionQuery } from '../queries/get-region/get-region.query.js';

@Controller('gyms')
export class GymsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('regions/:region')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getRegionResponseSchema })
  getRegion(
    @CurrentUser() user: AuthUser,
    @Param('region', regionPipe) region: Region,
  ) {
    return this.queryBus.execute(new GetRegionQuery(user.id, region));
  }

  @Post(':leaderId/challenge')
  @HttpCode(HttpStatus.NO_CONTENT)
  async challengeGym(
    @CurrentUser() user: AuthUser,
    @Param('leaderId', uuidParamPipe) leaderId: string,
    @Body({ schema: challengeGymInputSchema }) input: ChallengeGymInput,
  ) {
    await this.commandBus.execute(
      new ChallengeGymCommand(user.id, leaderId, input.pokemonIds),
    );
  }
}
