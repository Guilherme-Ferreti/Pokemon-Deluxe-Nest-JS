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
import { CurrentUser } from '@nestjs/authentication';
import { uuidParamPipe } from '../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../auth/session-auth.provider.js';
import {
  claimMissionInputSchema,
  type ClaimMissionInput,
} from './schemas/claim-mission-input.schema.js';
import { claimMissionResponseSchema } from './schemas/claim-mission-response.schema.js';
import { countClaimableResponseSchema } from './schemas/count-claimable-response.schema.js';
import { getMissionsResponseSchema } from './schemas/get-missions-response.schema.js';
import { rerollMissionResponseSchema } from './schemas/reroll-mission-response.schema.js';
import { MissionsClaimService } from './services/missions-claim.service.js';
import { MissionsCountClaimableService } from './services/missions-count-claimable.service.js';
import { MissionsGetService } from './services/missions-get.service.js';
import { MissionsRerollService } from './services/missions-reroll.service.js';

@Controller('missions')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class MissionsController {
  constructor(
    private readonly missionsGetService: MissionsGetService,
    private readonly missionsCountClaimableService: MissionsCountClaimableService,
    private readonly missionsClaimService: MissionsClaimService,
    private readonly missionsRerollService: MissionsRerollService,
  ) {}

  @Get()
  @SerializeOptions({ schema: getMissionsResponseSchema })
  getMissions(@CurrentUser() user: AuthUser) {
    return this.missionsGetService.getMissions(user);
  }

  @Get('claimable-count')
  @SerializeOptions({ schema: countClaimableResponseSchema })
  countClaimable(@CurrentUser() user: AuthUser) {
    return this.missionsCountClaimableService.countClaimable(user.id);
  }

  @Post(':missionId/claim')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: claimMissionResponseSchema })
  claimMission(
    @CurrentUser() user: AuthUser,
    @Param('missionId', uuidParamPipe) missionId: string,
    @Body({ schema: claimMissionInputSchema }) input: ClaimMissionInput,
  ) {
    return this.missionsClaimService.claimMission(user.id, missionId, input);
  }

  @Post(':missionId/reroll')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: rerollMissionResponseSchema })
  rerollMission(
    @CurrentUser() user: AuthUser,
    @Param('missionId', uuidParamPipe) missionId: string,
  ) {
    return this.missionsRerollService.rerollMission(user.id, missionId);
  }
}
