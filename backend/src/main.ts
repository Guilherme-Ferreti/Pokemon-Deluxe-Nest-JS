import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import corsConfig from './config/cors.config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
  });

  app.enableCors(app.get(corsConfig.KEY));

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
