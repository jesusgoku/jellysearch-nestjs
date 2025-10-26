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
          meilisearchHost: configService.get('MEILI_URL'),
          meilisearchApiKey: configService.getOrThrow('MEILI_MASTER_KEY'),

          jellyfinHost: configService.get('JELLYFIN_URL'),
          jellyfinConfigFolderPath: configService.get('JELLYFIN_CONFIG_DIR'),

          indexCronSchedule: configService.get('INDEX_CRON'),
        };
      },
    }),
  ],
})
export class AppModule {}
