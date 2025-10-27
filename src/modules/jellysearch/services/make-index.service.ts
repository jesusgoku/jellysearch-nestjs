import path from 'node:path';
import fs from 'node:fs';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Index } from 'meilisearch';
import { DatabaseSync } from 'node:sqlite';
import { SqliteItem } from '../interfaces/sqlite-item.interface';
import { MeiliItem } from '../interfaces/meili-item.interface';
import { MeiliSearchIndexProvider } from '../providers/meilisearch-index.provider';
import { sqlite2meili } from 'src/modules/jellysearch/utils/sqlite2meili';
import type { JellySearchConfig } from '../interfaces/jellysearch-config.interface';
import { JellySearchConfigProvider } from '../providers/jellysearch-config.provider';

@Injectable()
export class MakeIndexService {
  private readonly logger = new Logger(MakeIndexService.name);

  constructor(
    @Inject(JellySearchConfigProvider.provide)
    private readonly jellySearchConfig: JellySearchConfig,

    @Inject(MeiliSearchIndexProvider.provide)
    private readonly meiliSearchIndex: Index<MeiliItem>,
  ) {}

  async makeIndex() {
    try {
      this.logger.log('Indexing items...');

      const index = this.meiliSearchIndex;

      await index.updateSettings({
        filterableAttributes: ['type', 'parentId', 'isFolder'],
        sortableAttributes: ['communityRating', 'criticRating'],
        searchableAttributes: [
          'name',
          'artists',
          'albumArtists',
          'originalTitle',
          'productionYear',
          'seriesName',
          'genres',
          'tags',
          'studios',
          'overview',
        ],
        displayedAttributes: ['guid', 'name'],
        rankingRules: [
          'words',
          'typo',
          'proximity',
          'attribute',
          'sort',
          'exactness',
          'communityRating:desc',
          'criticRating:desc',
        ],
      });

      let isLegacy = true;
      let databasePath = path.join(
        this.jellySearchConfig.jellyfinConfigFolderPath,
        'data',
        'library.db',
      );

      if (!fs.existsSync(databasePath)) {
        this.logger.log('No library.db available, trying jellyfin.db');

        isLegacy = false;
        databasePath = path.join(
          this.jellySearchConfig.jellyfinConfigFolderPath,
          'data',
          'jellyfin.db',
        );
      }

      if (!fs.existsSync(databasePath)) {
        throw new Error(
          'Could not find either library.db or jellyfin.db in config folder',
        );
      }

      const db = new DatabaseSync(databasePath, { readOnly: true });

      const query = isLegacy
        ? db.prepare(
            'SELECT guid, type, ParentId, CommunityRating, Name, Overview, ProductionYear, Genres, Studios, Tags, IsFolder, CriticRating, OriginalTitle, SeriesName, Artists, AlbumArtists FROM TypedBaseItems',
          )
        : db.prepare(
            'SELECT id, Type, ParentId, CommunityRating, Name, Overview, ProductionYear, Genres, Studios, Tags, IsFolder, CriticRating, OriginalTitle, SeriesName, Artists, AlbumArtists FROM BaseItems',
          );

      const batchSize = 5_000;
      const items: MeiliItem[] = [];
      for (const row of query.iterate()) {
        const item = row as unknown as SqliteItem;

        try {
          items.push(sqlite2meili(item));
        } catch (err) {
          this.logger.error(
            'Could not add an item to the index, ignoring item',
          );
          this.logger.error(`Item index: ${items.length + 1}`);

          if (!item.Name) {
            this.logger.error(`Item name: ${item.Name}`);
          }

          if (err instanceof Error) this.logger.debug(err.message);
          this.logger.debug(err);
        }
      }

      if (items.length > 0) {
        await Promise.allSettled(
          index.addDocumentsInBatches(items, batchSize, {
            primaryKey: 'guid',
          }),
        );
      }

      this.logger.log(
        `Indexed ${items.length} items, it might take a few moments for Meilisearch to finish indexing`,
      );
    } catch (err) {
      if (err instanceof Error) this.logger.error(err.message);
      this.logger.error(err);

      throw err;
    }
  }
}
