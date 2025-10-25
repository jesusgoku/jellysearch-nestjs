import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { JellySearchModule } from '../jellysearch/jellysearch.module';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot(),

    ScheduleModule.forRoot(), //

    JellySearchModule.registerAsync({
      imports: [ConfigModule],

      inject: [ConfigService],

      useFactory(configService: ConfigService) {
        return {
          meilisearchHost: configService.getOrThrow('MEILISEARCH_HOST'),
          meilisearchApiKey: configService.getOrThrow('MEILISEARCH_MASTER_KEY'),

          jellyfinHost: configService.getOrThrow('JELLYFIN_HOST'),
          jellyfinConfigFolderPath: configService.getOrThrow(
            'JELLYFIN_CONFIG_FOLDER',
          ),
        };
      },
    }),
  ],
})
export class AppModule {}
