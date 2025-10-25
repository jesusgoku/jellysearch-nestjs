import { Module } from '@nestjs/common';
import { JellySearchController } from './jellysearch.controller';

@Module({
  controllers: [
    JellySearchController, //
  ],

  providers: [
  ],
})
