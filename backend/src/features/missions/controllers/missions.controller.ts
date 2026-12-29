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
import { uuidParamPipe } from '../../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import {
  claimMissionInputSchema,
  type ClaimMissionInput,
} from '../schemas/inputs/claim-mission-input.schema.js';
import { claimMissionResponseSchema } from '../schemas/responses/claim-mission-response.schema.js';
import { countClaimableResponseSchema } from '../schemas/responses/count-claimable-response.schema.js';
import { getMissionsResponseSchema } from '../schemas/responses/get-missions-response.schema.js';
import { rerollMissionResponseSchema } from '../schemas/responses/reroll-mission-response.schema.js';
import { ClaimMissionCommand } from '../commands/claim-mission/claim-mission.command.js';
import { CountClaimableQuery } from '../queries/count-claimable/count-claimable.query.js';
import { GetMissionsQuery } from '../queries/get-missions/get-missions.query.js';
import { RerollMissionCommand } from '../commands/reroll-mission/reroll-mission.command.js';

@Controller('missions')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class MissionsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @SerializeOptions({ schema: getMissionsResponseSchema })
  getMissions(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new GetMissionsQuery(user));
  }

  @Get('claimable-count')
  @SerializeOptions({ schema: countClaimableResponseSchema })
  countClaimable(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new CountClaimableQuery(user.id));
  }

  @Post(':missionId/claim')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: claimMissionResponseSchema })
  claimMission(
    @CurrentUser() user: AuthUser,
    @Param('missionId', uuidParamPipe) missionId: string,
    @Body({ schema: claimMissionInputSchema }) input: ClaimMissionInput,
  ) {
    return this.commandBus.execute(
      new ClaimMissionCommand(user.id, missionId, input),
    );
  }

  @Post(':missionId/reroll')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: rerollMissionResponseSchema })
  rerollMission(
    @CurrentUser() user: AuthUser,
    @Param('missionId', uuidParamPipe) missionId: string,
  ) {
    return this.commandBus.execute(
      new RerollMissionCommand(user.id, missionId),
    );
  }
}
