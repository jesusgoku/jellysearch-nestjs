import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app/app.module';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get<ConfigService>(ConfigService);
  const logger = new Logger('bootstrap');
  const PORT = configService.get<number>('PORT', 5000);
  await app.listen(PORT);
  logger.log(`Listen on: http://0.0.0.0:${PORT}`);
}
bootstrap().catch((err) => {
  console.log(err);
});
