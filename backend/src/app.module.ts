import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DrizzleModule } from '@nestjs/drizzle';
import databaseConfig from './config/database.config.js';
import { envSchema } from './config/env.schema.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [databaseConfig],
      cache: process.env.NODE_ENV === 'production',
      validationSchema: envSchema,
    }),
    DrizzleModule.forRootAsync(databaseConfig.asProvider()),
  ],
})
export class AppModule {}
