import { Module } from '@nestjs/common';
import { JellySearchController } from './jellysearch.controller';
import { MakeIndexTask } from './tasks/make-index.task';
import { JellySearchConfigurableModuleClass } from './jellysearch.module-definition';
import { MeiliSearchClientProvider } from './providers/meilisearch-client.provider';
import { MeiliSearchIndexProvider } from './providers/meilisearch-index.provider';
import { MakeIndexService } from './services/make-index.service';
import { SearchService } from './services/search.service';
import { JellyfinClientService } from './services/jellyfin-client.service';

@Module({
  controllers: [
    JellySearchController, //
  ],

  providers: [
    MeiliSearchClientProvider,
    MeiliSearchIndexProvider,
    JellyfinClientService,
    MakeIndexService,
    SearchService,
    MakeIndexTask,
  ],
})
export class JellySearchModule extends JellySearchConfigurableModuleClass {}
