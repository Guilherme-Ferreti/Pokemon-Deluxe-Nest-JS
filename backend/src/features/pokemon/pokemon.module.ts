import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { PokemonService } from './services/pokemon.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  providers: [PokemonService],
  exports: [PokemonService],
})
export class PokemonModule {}
