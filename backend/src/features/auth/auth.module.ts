import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { RegisterHandler } from './commands/register/register.handler.js';
import { ListLayoutSpritesHandler } from './queries/list-layout-sprites/list-layout-sprites.handler.js';
import { ListStarterRegionsHandler } from './queries/list-starter-regions/list-starter-regions.handler.js';
import { AuthController } from './controllers/auth.controller.js';
import { DrizzleSessionStore } from './session/drizzle-session.store.js';
import { LoginService } from './services/login.service.js';
import { RegistrationValidationService } from './services/registration-validation.service.js';
import { SessionAuth } from './session/session-auth.provider.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    PokemonModule,
    InventoryModule,
  ],
  controllers: [AuthController],
  providers: [
    ListStarterRegionsHandler,
    ListLayoutSpritesHandler,
    LoginService,
    RegisterHandler,
    RegistrationValidationService,
    SessionAuth,
    DrizzleSessionStore,
  ],
})
export class AuthModule {}
