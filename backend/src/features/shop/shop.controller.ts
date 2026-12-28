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
import {
  buyItemInputSchema,
  type BuyItemInput,
} from './schemas/buy-item-input.schema.js';
import { buyItemResponseSchema } from './schemas/buy-item-response.schema.js';
import { getShopResponseSchema } from './schemas/get-shop-response.schema.js';
import { ShopBuyItemService } from './services/shop-buy-item.service.js';
import { ShopGetService } from './services/shop-get.service.js';

@Controller('shop')
export class ShopController {
  constructor(
    private readonly shopGetService: ShopGetService,
    private readonly shopBuyItemService: ShopBuyItemService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getShopResponseSchema })
  getShop(@CurrentUser() user: AuthUser) {
    return this.shopGetService.getShop(user.id);
  }

  @Post('buy')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: buyItemResponseSchema })
  buyItem(
    @CurrentUser() user: AuthUser,
    @Body({ schema: buyItemInputSchema }) input: BuyItemInput,
  ) {
    return this.shopBuyItemService.buyItem(user.id, input);
  }
}
