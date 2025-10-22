import { Module } from '@nestjs/common';
import { JellySearchController } from './jellysearch.controller';
import { JellySearchService } from './jellysearch.service';

@Module({
  controllers: [
    JellySearchController, //
  ],

  providers: [
    JellySearchService, //
  ],
})
export class JellySearchModule {}
