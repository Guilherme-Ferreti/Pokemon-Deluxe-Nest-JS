import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import { uuidParamPipe } from '../../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { AcceptOfferCommand } from '../commands/accept-offer/accept-offer.command.js';
import { DeclineOfferCommand } from '../commands/decline-offer/decline-offer.command.js';
import { WithdrawOfferCommand } from '../commands/withdraw-offer/withdraw-offer.command.js';

@Controller('trading/offers')
export class TradeOffersController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post(':offerId/accept')
  @HttpCode(HttpStatus.NO_CONTENT)
  async acceptOffer(
    @CurrentUser() user: AuthUser,
    @Param('offerId', uuidParamPipe) offerId: string,
  ) {
    await this.commandBus.execute(new AcceptOfferCommand(user.id, offerId));
  }

  @Post(':offerId/decline')
  @HttpCode(HttpStatus.NO_CONTENT)
  async declineOffer(
    @CurrentUser() user: AuthUser,
    @Param('offerId', uuidParamPipe) offerId: string,
  ) {
    await this.commandBus.execute(new DeclineOfferCommand(user.id, offerId));
  }

  @Delete(':offerId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async withdrawOffer(
    @CurrentUser() user: AuthUser,
    @Param('offerId', uuidParamPipe) offerId: string,
  ) {
    await this.commandBus.execute(new WithdrawOfferCommand(user.id, offerId));
  }
}
