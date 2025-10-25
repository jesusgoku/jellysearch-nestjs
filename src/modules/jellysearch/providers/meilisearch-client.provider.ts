import { FactoryProvider } from '@nestjs/common';
import { JELLYSEARCH_MODULE_OPTIONS_TOKEN } from '../jellysearch.module-definition';
import { JellySearchModuleOptions } from '../interfaces/jellysearch-module-options.interface';
import { MeiliSearch } from 'meilisearch';

export const MeiliSearchClientProvider: FactoryProvider<MeiliSearch> = {
  provide: Symbol('MeiliSearchClientProvider'),

  inject: [JELLYSEARCH_MODULE_OPTIONS_TOKEN],

  useFactory(moduleOptions: JellySearchModuleOptions) {
    return new MeiliSearch({
      host: moduleOptions.meilisearchHost,
      apiKey: moduleOptions.meilisearchApiKey,
    });
  },
};
