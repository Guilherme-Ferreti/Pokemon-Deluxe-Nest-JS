import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { BattleController } from './battle.controller.js';
import { BattleForfeitService } from './services/battle-forfeit.service.js';
import { BattleSendOutPokemonService } from './services/battle-send-out-pokemon.service.js';
import { BattleStartWildService } from './services/battle-start-wild.service.js';
import { BattleSwitchPokemonService } from './services/battle-switch-pokemon.service.js';
import { BattleTakeTurnService } from './services/battle-take-turn.service.js';
import { BattleService } from './services/battle.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), PokemonModule],
  controllers: [BattleController],
  providers: [
    BattleService,
    BattleStartWildService,
    BattleTakeTurnService,
    BattleSwitchPokemonService,
    BattleSendOutPokemonService,
    BattleForfeitService,
  ],
  exports: [BattleStartWildService],
})
export class BattleModule {}
