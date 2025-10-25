import { Module } from '@nestjs/common';
import { JellySearchModule } from '../jellysearch/jellysearch.module';

@Module({
  imports: [JellySearchModule],
})
export class AppModule {}
