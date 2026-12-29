import {
  Body,
  Controller,
  Delete,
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
import type { Region } from '../../../common/types/region.enum.js';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import {
  startRunInputSchema,
  type StartRunInput,
} from '../schemas/inputs/start-run-input.schema.js';
import { getRegionResponseSchema } from '../schemas/responses/get-region-response.schema.js';
import { ContinueRunCommand } from '../commands/continue-run/continue-run.command.js';
import { QuitRunCommand } from '../commands/quit-run/quit-run.command.js';
import { StartRunCommand } from '../commands/start-run/start-run.command.js';
import { GetRegionQuery } from '../queries/get-region/get-region.query.js';

@Controller('elite-four')
export class EliteFourController {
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

  @Post('run')
  @HttpCode(HttpStatus.NO_CONTENT)
  async startRun(
    @CurrentUser() user: AuthUser,
    @Body({ schema: startRunInputSchema }) input: StartRunInput,
  ) {
    await this.commandBus.execute(new StartRunCommand(user.id, input.region));
  }

  @Post('run/continue')
  @HttpCode(HttpStatus.NO_CONTENT)
  async continueRun(@CurrentUser() user: AuthUser) {
    await this.commandBus.execute(new ContinueRunCommand(user.id));
  }

  @Delete('run')
  @HttpCode(HttpStatus.NO_CONTENT)
  async quitRun(@CurrentUser() user: AuthUser) {
    await this.commandBus.execute(new QuitRunCommand(user.id));
  }
}
