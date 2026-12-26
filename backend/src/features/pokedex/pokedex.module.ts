import { Module } from '@nestjs/common';
import { PokedexController } from './pokedex.controller.js';
import { PokedexService } from './services/pokedex.service.js';

@Module({
  controllers: [PokedexController],
  providers: [PokedexService],
})
export class PokedexModule {}
