import { Module } from '@nestjs/common';
import { BoxController } from './box.controller.js';
import { BoxListService } from './services/box-list.service.js';

@Module({
  controllers: [BoxController],
  providers: [BoxListService],
})
export class BoxModule {}
