import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { AuthPagesService } from './services/auth-pages.service.js';
import { AuthController } from './auth.controller.js';
import { DrizzleSessionStore } from './drizzle-session.store.js';
import { LoginService } from './services/login.service.js';
import { RegistrationService } from './services/registration.service.js';
import { RegistrationValidationService } from './services/registration-validation.service.js';
import { SessionAuth } from './session-auth.provider.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    PokemonModule,
    InventoryModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthPagesService,
    LoginService,
    RegistrationService,
    RegistrationValidationService,
    SessionAuth,
    DrizzleSessionStore,
  ],
})
export class AuthModule {}
