import {
  Controller,
  Get,
  Inject,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { ConfigType } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { latestCaptureSchema } from '../captures/schemas/latest-capture.schema.js';
import { CapturesListLatestService } from '../captures/services/captures-list-latest.service.js';
import { getDailiesResponseSchema } from '../missions/schemas/get-dailies-response.schema.js';
import { MissionsGetDailiesService } from '../missions/services/missions-get-dailies.service.js';
import { recentTradeSchema } from '../trading/schemas/responses/recent-trade.schema.js';
import { ListRecentTradesQuery } from '../trading/queries/list-recent-trades/list-recent-trades.query.js';
import { getWaitingResponseSchema } from './schemas/get-waiting-response.schema.js';
import { DashboardGetWaitingService } from './services/dashboard-get-waiting.service.js';

/** One endpoint per card, so each one loads by itself. */
@Controller('dashboard')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class DashboardController {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly dashboardGetWaitingService: DashboardGetWaitingService,
    private readonly missionsGetDailiesService: MissionsGetDailiesService,
    private readonly capturesListLatestService: CapturesListLatestService,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('waiting')
  @SerializeOptions({ schema: getWaitingResponseSchema })
  getWaiting(@CurrentUser() user: AuthUser) {
    return this.dashboardGetWaitingService.getWaiting(user.id);
  }

  @Get('daily-missions')
  @SerializeOptions({ schema: getDailiesResponseSchema })
  getDailies(@CurrentUser() user: AuthUser) {
    return this.missionsGetDailiesService.getDailies(user);
  }

  @Get('latest-captures')
  @SerializeOptions({ schema: latestCaptureSchema })
  listLatestCaptures() {
    return this.capturesListLatestService.listLatestCaptures(
      this.game.dashboard.latestCaptures,
    );
  }

  @Get('recent-trades')
  @SerializeOptions({ schema: recentTradeSchema })
  listRecentTrades() {
    return this.queryBus.execute(
      new ListRecentTradesQuery(this.game.dashboard.recentTrades),
    );
  }
}
