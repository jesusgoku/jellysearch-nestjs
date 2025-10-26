import { FactoryProvider } from '@nestjs/common';
import { JellySearchModuleOptions } from '../interfaces/jellysearch-module-options.interface';
import { JELLYSEARCH_MODULE_OPTIONS_TOKEN } from '../jellysearch.module-definition';
import { JellySearchConfig } from '../interfaces/jellysearch-config.interface';

export const JellySearchConfigProvider: FactoryProvider<JellySearchConfig> = {
  provide: Symbol('JellySearchConfigProvider'),

  inject: [JELLYSEARCH_MODULE_OPTIONS_TOKEN],

  useFactory: (moduleOptions: JellySearchModuleOptions) => {
    return {
      indexCronSchedule: moduleOptions.indexCronSchedule ?? null,
      jellyfinConfigFolderPath:
        moduleOptions.jellyfinConfigFolderPath ?? '/config',
      jellyfinHost: moduleOptions.jellyfinHost ?? 'http://jellyfin:8096',
      meilisearchApiKey: moduleOptions.meilisearchApiKey,
      meilisearchHost:
        moduleOptions.meilisearchHost ?? 'http://meilisearch:7700',
    };
  },
};
