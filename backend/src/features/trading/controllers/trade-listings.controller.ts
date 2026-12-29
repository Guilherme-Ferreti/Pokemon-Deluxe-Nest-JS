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
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import { uuidParamPipe } from '../../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import {
  createListingInputSchema,
  type CreateListingInput,
} from '../schemas/inputs/create-listing-input.schema.js';
import { createListingResponseSchema } from '../schemas/responses/create-listing-response.schema.js';
import { getListingResponseSchema } from '../schemas/responses/get-listing-response.schema.js';
import {
  listListingsFiltersSchema,
  type ListListingsFilters,
} from '../schemas/filters/list-listings-filters.schema.js';
import { listListingsResponseSchema } from '../schemas/responses/list-listings-response.schema.js';
import {
  makeOfferInputSchema,
  type MakeOfferInput,
} from '../schemas/inputs/make-offer-input.schema.js';
import { CancelListingCommand } from '../commands/cancel-listing/cancel-listing.command.js';
import { CreateListingCommand } from '../commands/create-listing/create-listing.command.js';
import { GetListingQuery } from '../queries/get-listing/get-listing.query.js';
import { ListListingsQuery } from '../queries/list-listings/list-listings.query.js';
import { MakeOfferCommand } from '../commands/make-offer/make-offer.command.js';

@Controller('trading/listings')
export class TradeListingsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listListingsResponseSchema })
  listListings(
    @Query({ schema: listListingsFiltersSchema }) filters: ListListingsFilters,
  ) {
    return this.queryBus.execute(new ListListingsQuery(filters));
  }

  @Post()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: createListingResponseSchema })
  createListing(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createListingInputSchema }) input: CreateListingInput,
  ) {
    return this.commandBus.execute(new CreateListingCommand(user.id, input));
  }

  @Get(':listingId')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getListingResponseSchema })
  getListing(
    @CurrentUser() user: AuthUser,
    @Param('listingId', uuidParamPipe) listingId: string,
  ) {
    return this.queryBus.execute(new GetListingQuery(user.id, listingId));
  }

  @Delete(':listingId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cancelListing(
    @CurrentUser() user: AuthUser,
    @Param('listingId', uuidParamPipe) listingId: string,
  ) {
    await this.commandBus.execute(new CancelListingCommand(user.id, listingId));
  }

  @Post(':listingId/offers')
  @HttpCode(HttpStatus.NO_CONTENT)
  async makeOffer(
    @CurrentUser() user: AuthUser,
    @Param('listingId', uuidParamPipe) listingId: string,
    @Body({ schema: makeOfferInputSchema }) input: MakeOfferInput,
  ) {
    await this.commandBus.execute(
      new MakeOfferCommand(user.id, listingId, input),
    );
  }
}
