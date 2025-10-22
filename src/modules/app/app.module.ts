import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JellySearchModule } from '../jellysearch/jellysearch.module';

@Module({
  imports: [JellySearchModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
