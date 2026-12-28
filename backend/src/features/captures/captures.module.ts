import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { CapturesListener } from './listeners/captures.listener.js';
import { CapturesListLatestService } from './services/captures-list-latest.service.js';
import { CapturesRecordService } from './services/captures-record.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  providers: [
    CapturesListLatestService,
    CapturesRecordService,
    CapturesListener,
  ],
  exports: [CapturesListLatestService],
})
export class CapturesModule {}
