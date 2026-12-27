import { Module } from '@nestjs/common';
import { AttackdexController } from './attackdex.controller.js';
import { AttackdexListService } from './services/attackdex-list.service.js';

@Module({
  controllers: [AttackdexController],
  providers: [AttackdexListService],
})
export class AttackdexModule {}
