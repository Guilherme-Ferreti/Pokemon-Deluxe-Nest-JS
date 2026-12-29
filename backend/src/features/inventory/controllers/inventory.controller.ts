import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { getInventoryResponseSchema } from '../schemas/responses/get-inventory-response.schema.js';
import {
  setXpShareInputSchema,
  type SetXpShareInput,
} from '../schemas/inputs/set-xp-share-input.schema.js';
import { SetXpShareCommand } from '../commands/set-xp-share/set-xp-share.command.js';
import { GetInventoryQuery } from '../queries/get-inventory/get-inventory.query.js';

@Controller('inventory')
export class InventoryController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getInventoryResponseSchema })
  getInventory(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new GetInventoryQuery(user));
  }

  @Post('xp-share')
  @HttpCode(HttpStatus.NO_CONTENT)
  async setXpShare(
    @CurrentUser() user: AuthUser,
    @Body({ schema: setXpShareInputSchema }) input: SetXpShareInput,
  ) {
    await this.commandBus.execute(
      new SetXpShareCommand(user.id, input.isEnabled),
    );
  }
}
