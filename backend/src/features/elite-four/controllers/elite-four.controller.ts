import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import {
  startRunInputSchema,
  type StartRunInput,
} from '../schemas/inputs/start-run-input.schema.js';
import { ContinueRunCommand } from '../commands/continue-run/continue-run.command.js';
import { QuitRunCommand } from '../commands/quit-run/quit-run.command.js';
import { StartRunCommand } from '../commands/start-run/start-run.command.js';

@Controller('elite-four/run')
export class EliteFourController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  async startRun(
    @CurrentUser() user: AuthUser,
    @Body({ schema: startRunInputSchema }) input: StartRunInput,
  ) {
    await this.commandBus.execute(new StartRunCommand(user.id, input.region));
  }

  @Post('continue')
  @HttpCode(HttpStatus.NO_CONTENT)
  async continueRun(@CurrentUser() user: AuthUser) {
    await this.commandBus.execute(new ContinueRunCommand(user.id));
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async quitRun(@CurrentUser() user: AuthUser) {
    await this.commandBus.execute(new QuitRunCommand(user.id));
  }
}
