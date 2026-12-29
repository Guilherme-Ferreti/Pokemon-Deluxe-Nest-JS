import { Module } from '@nestjs/common';
import { AttackdexController } from './controllers/attackdex.controller.js';
import { ListMovesHandler } from './queries/list-moves/list-moves.handler.js';

@Module({
  controllers: [AttackdexController],
  providers: [ListMovesHandler],
})
export class AttackdexModule {}
