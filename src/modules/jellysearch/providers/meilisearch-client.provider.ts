import { FactoryProvider } from '@nestjs/common';
import { JellySearchConfig } from '../interfaces/jellysearch-config.interface';
import { MeiliSearch } from 'meilisearch';
import { JellySearchConfigProvider } from './jellysearch-config.provider';

export const MeiliSearchClientProvider: FactoryProvider<MeiliSearch> = {
  provide: Symbol('MeiliSearchClientProvider'),

  inject: [JellySearchConfigProvider.provide],

  useFactory(jellySearchConfig: JellySearchConfig) {
    return new MeiliSearch({
      host: jellySearchConfig.meilisearchHost,
      apiKey: jellySearchConfig.meilisearchApiKey,
    });
  },
};
