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
import type { Region } from '../../common/types/region.enum.js';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { regionPipe } from './pipes/region.pipe.js';
import {
  challengeGymInputSchema,
  type ChallengeGymInput,
} from './schemas/challenge-gym-input.schema.js';
import { getRegionResponseSchema } from './schemas/get-region-response.schema.js';
import { GymsChallengeService } from './services/gyms-challenge.service.js';
import { GymsGetRegionService } from './services/gyms-get-region.service.js';

@Controller('gyms')
export class GymsController {
  constructor(
    private readonly gymsGetRegionService: GymsGetRegionService,
    private readonly gymsChallengeService: GymsChallengeService,
  ) {}

  @Get('regions/:region')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getRegionResponseSchema })
  getRegion(
    @CurrentUser() user: AuthUser,
    @Param('region', regionPipe) region: Region,
  ) {
    return this.gymsGetRegionService.getRegion(user.id, region);
  }

  @Post(':leaderId/challenge')
  @HttpCode(HttpStatus.NO_CONTENT)
  async challengeGym(
    @CurrentUser() user: AuthUser,
    @Param('leaderId', uuidParamPipe) leaderId: string,
    @Body({ schema: challengeGymInputSchema }) input: ChallengeGymInput,
  ) {
    await this.gymsChallengeService.challengeGym(
      user.id,
      leaderId,
      input.pokemonIds,
    );
  }
}
