import { Module } from '@nestjs/common';
import { BoxController } from './box.controller.js';
import { BoxService } from './services/box.service.js';

@Module({
  controllers: [BoxController],
  providers: [BoxService],
})
export class BoxModule {}
