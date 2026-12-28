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
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { getInventoryResponseSchema } from './schemas/get-inventory-response.schema.js';
import {
  setXpShareInputSchema,
  type SetXpShareInput,
} from './schemas/set-xp-share-input.schema.js';
import { InventoryGetService } from './services/inventory-get.service.js';
import { InventorySetXpShareService } from './services/inventory-set-xp-share.service.js';

@Controller('inventory')
export class InventoryController {
  constructor(
    private readonly inventoryGetService: InventoryGetService,
    private readonly inventorySetXpShareService: InventorySetXpShareService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getInventoryResponseSchema })
  getInventory(@CurrentUser() user: AuthUser) {
    return this.inventoryGetService.getInventory(user);
  }

  @Post('xp-share')
  @HttpCode(HttpStatus.NO_CONTENT)
  async setXpShare(
    @CurrentUser() user: AuthUser,
    @Body({ schema: setXpShareInputSchema }) input: SetXpShareInput,
  ) {
    await this.inventorySetXpShareService.setXpShare(user.id, input.isEnabled);
  }
}
