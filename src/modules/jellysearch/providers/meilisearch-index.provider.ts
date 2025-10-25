import { FactoryProvider } from '@nestjs/common';
import { MeiliSearchClientProvider } from './meilisearch-client.provider';
import { Index, MeiliSearch } from 'meilisearch';
import { MeiliItem } from '../interfaces/meili-item.interface';

export const MeiliSearchIndexProvider: FactoryProvider<Index<MeiliItem>> = {
  provide: Symbol('MeiliSearchIndexProvider'),

  inject: [MeiliSearchClientProvider.provide],

  useFactory(meiliSearchClient: MeiliSearch) {
    return meiliSearchClient.index('items');
  },
};
