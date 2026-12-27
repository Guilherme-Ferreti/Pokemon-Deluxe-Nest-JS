import type { NestExpressApplication } from '@nestjs/platform-express';
import corsConfig from './config/cors.config.js';

export function configureApp(app: NestExpressApplication) {
  app.set('trust proxy', 'loopback');
  app.enableCors(app.get(corsConfig.KEY));
}
