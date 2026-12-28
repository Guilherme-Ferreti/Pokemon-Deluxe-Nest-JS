import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { uuidParamPipe } from '../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { TradingAcceptOfferService } from './services/trading-accept-offer.service.js';
import { TradingDeclineOfferService } from './services/trading-decline-offer.service.js';
import { TradingWithdrawOfferService } from './services/trading-withdraw-offer.service.js';

@Controller('trading/offers')
export class TradeOffersController {
  constructor(
    private readonly tradingAcceptOfferService: TradingAcceptOfferService,
    private readonly tradingDeclineOfferService: TradingDeclineOfferService,
    private readonly tradingWithdrawOfferService: TradingWithdrawOfferService,
  ) {}

  @Post(':offerId/accept')
  @HttpCode(HttpStatus.NO_CONTENT)
  async acceptOffer(
    @CurrentUser() user: AuthUser,
    @Param('offerId', uuidParamPipe) offerId: string,
  ) {
    await this.tradingAcceptOfferService.acceptOffer(user.id, offerId);
  }

  @Post(':offerId/decline')
  @HttpCode(HttpStatus.NO_CONTENT)
  async declineOffer(
    @CurrentUser() user: AuthUser,
    @Param('offerId', uuidParamPipe) offerId: string,
  ) {
    await this.tradingDeclineOfferService.declineOffer(user.id, offerId);
  }

  @Delete(':offerId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async withdrawOffer(
    @CurrentUser() user: AuthUser,
    @Param('offerId', uuidParamPipe) offerId: string,
  ) {
    await this.tradingWithdrawOfferService.withdrawOffer(user.id, offerId);
  }
}
