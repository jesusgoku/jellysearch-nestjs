import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app/app.module';
import { MakeIndexService } from './modules/jellysearch/services/make-index.service';

(async () => {
  const app = await NestFactory.createApplicationContext(AppModule);
  const makeIndexService = app.get(MakeIndexService);
  await makeIndexService.makeIndex();
})().catch((err) => {
  console.log(err);
});
