import { Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { DrizzleModule } from '@nestjs/drizzle';
import databaseConfig from './config/database.config.js';
import { envSchema } from './config/env.schema.js';
import gameConfig from './config/game.config.js';
import { AttackdexModule } from './features/attackdex/attackdex.module.js';
import { BattleModule } from './features/battle/battle.module.js';
import { BoxModule } from './features/box/box.module.js';
import { CapturesModule } from './features/captures/captures.module.js';
import { DashboardModule } from './features/dashboard/dashboard.module.js';
import { ExplorationModule } from './features/exploration/exploration.module.js';
import { InventoryModule } from './features/inventory/inventory.module.js';
import { MissionsModule } from './features/missions/missions.module.js';
import { NotificationsModule } from './features/notifications/notifications.module.js';
import { NurseryModule } from './features/nursery/nursery.module.js';
import { PartyModule } from './features/party/party.module.js';
import { TrainersModule } from './features/trainers/trainers.module.js';
import { BattleTowerModule } from './features/battle-tower/battle-tower.module.js';
import { EliteFourModule } from './features/elite-four/elite-four.module.js';
import { GymsModule } from './features/gyms/gyms.module.js';
import { PlayersModule } from './features/players/players.module.js';
import { PokedexModule } from './features/pokedex/pokedex.module.js';
import { ShopModule } from './features/shop/shop.module.js';
import { TradingModule } from './features/trading/trading.module.js';
import { AuthModule } from './features/auth/auth.module.js';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { schemaValidationPipe } from './common/pipes/schema-validation.pipe.js';
import { AuthenticationModule } from '@nestjs/authentication';
import authConfig from './config/auth.config.js';
import corsConfig from './config/cors.config.js';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import rateLimitConfig from './config/rate-limit.config.js';
import redisConfig from './config/redis.config.js';
import { EventsModule } from './events/events.module.js';
import { AppCacheModule } from './cache/app-cache.module.js';
import { RedisThrottlerStorage } from './cache/redis-throttler.storage.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [
        authConfig,
        corsConfig,
        databaseConfig,
        gameConfig,
        rateLimitConfig,
        redisConfig,
      ],
      cache: process.env.NODE_ENV === 'production',
      validationSchema: envSchema,
    }),
    DrizzleModule.forRootAsync(databaseConfig.asProvider()),
    AppCacheModule,
    EventsModule,
    CqrsModule.forRoot(),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule.forFeature(rateLimitConfig)],
      inject: [rateLimitConfig.KEY, RedisThrottlerStorage],
      useFactory: (
        config: ConfigType<typeof rateLimitConfig>,
        storage: RedisThrottlerStorage,
      ) => ({ ...config, storage }),
    }),
    AuthenticationModule.forRootAsync(authConfig.asProvider()),
    ScheduleModule.forRoot(),
    AttackdexModule,
    PokedexModule,
    BoxModule,
    PartyModule,
    NurseryModule,
    InventoryModule,
    ShopModule,
    TradingModule,
    PlayersModule,
    BattleModule,
    ExplorationModule,
    TrainersModule,
    GymsModule,
    EliteFourModule,
    BattleTowerModule,
    MissionsModule,
    CapturesModule,
    DashboardModule,
    NotificationsModule,
    AuthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_PIPE,
      useValue: schemaValidationPipe,
    },
  ],
})
export class AppModule {}
