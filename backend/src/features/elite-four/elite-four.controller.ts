import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import {
  startRunInputSchema,
  type StartRunInput,
} from './schemas/start-run-input.schema.js';
import { EliteFourContinueRunService } from './services/elite-four-continue-run.service.js';
import { EliteFourQuitRunService } from './services/elite-four-quit-run.service.js';
import { EliteFourStartRunService } from './services/elite-four-start-run.service.js';

@Controller('elite-four/run')
export class EliteFourController {
  constructor(
    private readonly eliteFourStartRunService: EliteFourStartRunService,
    private readonly eliteFourContinueRunService: EliteFourContinueRunService,
    private readonly eliteFourQuitRunService: EliteFourQuitRunService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  async startRun(
    @CurrentUser() user: AuthUser,
    @Body({ schema: startRunInputSchema }) input: StartRunInput,
  ) {
    await this.eliteFourStartRunService.startRun(user.id, input.region);
  }

  @Post('continue')
  @HttpCode(HttpStatus.NO_CONTENT)
  async continueRun(@CurrentUser() user: AuthUser) {
    await this.eliteFourContinueRunService.continueRun(user.id);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async quitRun(@CurrentUser() user: AuthUser) {
    await this.eliteFourQuitRunService.quitRun(user.id);
  }
}
