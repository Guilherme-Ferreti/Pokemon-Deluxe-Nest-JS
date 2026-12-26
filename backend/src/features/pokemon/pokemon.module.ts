import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { PokemonService } from './pokemon.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  providers: [PokemonService],
  exports: [PokemonService],
})
export class PokemonModule {}
