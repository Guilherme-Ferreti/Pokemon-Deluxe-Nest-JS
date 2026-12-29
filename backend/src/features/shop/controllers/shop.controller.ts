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
import {
  buyItemInputSchema,
  type BuyItemInput,
} from '../schemas/inputs/buy-item-input.schema.js';
import { buyItemResponseSchema } from '../schemas/responses/buy-item-response.schema.js';
import { getShopResponseSchema } from '../schemas/responses/get-shop-response.schema.js';
import { BuyItemCommand } from '../commands/buy-item/buy-item.command.js';
import { GetShopQuery } from '../queries/get-shop/get-shop.query.js';

@Controller('shop')
export class ShopController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getShopResponseSchema })
  getShop(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new GetShopQuery(user.id));
  }

  @Post('buy')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: buyItemResponseSchema })
  buyItem(
    @CurrentUser() user: AuthUser,
    @Body({ schema: buyItemInputSchema }) input: BuyItemInput,
  ) {
    return this.commandBus.execute(new BuyItemCommand(user.id, input));
  }
}
