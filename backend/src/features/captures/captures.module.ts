import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { CapturesListener } from './listeners/captures.listener.js';
import { ListLatestCapturesHandler } from './queries/list-latest-captures/list-latest-captures.handler.js';
import { CapturesRecordService } from './services/captures-record.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  providers: [
    ListLatestCapturesHandler,
    CapturesRecordService,
    CapturesListener,
  ],
})
export class CapturesModule {}
