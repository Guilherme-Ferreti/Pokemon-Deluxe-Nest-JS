import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { uuidParamPipe } from '../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../auth/session-auth.provider.js';
import {
  createListingInputSchema,
  type CreateListingInput,
} from './schemas/create-listing-input.schema.js';
import { createListingResponseSchema } from './schemas/create-listing-response.schema.js';
import { getListingResponseSchema } from './schemas/get-listing-response.schema.js';
import {
  listListingsQuerySchema,
  type ListListingsQuery,
} from './schemas/list-listings-query.schema.js';
import { listListingsResponseSchema } from './schemas/list-listings-response.schema.js';
import {
  makeOfferInputSchema,
  type MakeOfferInput,
} from './schemas/make-offer-input.schema.js';
import { TradingCancelListingService } from './services/trading-cancel-listing.service.js';
import { TradingCreateListingService } from './services/trading-create-listing.service.js';
import { TradingGetListingService } from './services/trading-get-listing.service.js';
import { TradingListListingsService } from './services/trading-list-listings.service.js';
import { TradingMakeOfferService } from './services/trading-make-offer.service.js';

@Controller('trading/listings')
export class TradeListingsController {
  constructor(
    private readonly tradingListListingsService: TradingListListingsService,
    private readonly tradingGetListingService: TradingGetListingService,
    private readonly tradingCreateListingService: TradingCreateListingService,
    private readonly tradingCancelListingService: TradingCancelListingService,
    private readonly tradingMakeOfferService: TradingMakeOfferService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listListingsResponseSchema })
  listListings(
    @Query({ schema: listListingsQuerySchema }) query: ListListingsQuery,
  ) {
    return this.tradingListListingsService.listListings(query);
  }

  @Post()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: createListingResponseSchema })
  createListing(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createListingInputSchema }) input: CreateListingInput,
  ) {
    return this.tradingCreateListingService.createListing(user.id, input);
  }

  @Get(':listingId')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getListingResponseSchema })
  getListing(
    @CurrentUser() user: AuthUser,
    @Param('listingId', uuidParamPipe) listingId: string,
  ) {
    return this.tradingGetListingService.getListing(user.id, listingId);
  }

  @Delete(':listingId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cancelListing(
    @CurrentUser() user: AuthUser,
    @Param('listingId', uuidParamPipe) listingId: string,
  ) {
    await this.tradingCancelListingService.cancelListing(user.id, listingId);
  }

  @Post(':listingId/offers')
  @HttpCode(HttpStatus.NO_CONTENT)
  async makeOffer(
    @CurrentUser() user: AuthUser,
    @Param('listingId', uuidParamPipe) listingId: string,
    @Body({ schema: makeOfferInputSchema }) input: MakeOfferInput,
  ) {
    await this.tradingMakeOfferService.makeOffer(user.id, listingId, input);
  }
}
