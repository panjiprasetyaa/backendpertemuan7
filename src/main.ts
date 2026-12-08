import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

/**
 * Entry point aplikasi NestJS Sistem Perpustakaan Digital.
 */
async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  logger.log(`Sistem Perpustakaan Digital berjalan di http://localhost:${port}`);
}
await bootstrap();
