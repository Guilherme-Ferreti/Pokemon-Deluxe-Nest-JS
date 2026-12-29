import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { CapturesListener } from './listeners/captures.listener.js';
import { ListLatestCapturesHandler } from './queries/list-latest-captures/list-latest-captures.handler.js';
import { RecordCaptureService } from './services/record-capture.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  providers: [
    ListLatestCapturesHandler,
    RecordCaptureService,
    CapturesListener,
  ],
})
export class CapturesModule {}
