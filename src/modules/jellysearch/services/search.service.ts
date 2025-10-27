import { Inject, Injectable, Logger } from '@nestjs/common';
import { Index } from 'meilisearch';
import { MeiliItem } from '../interfaces/meili-item.interface';
import { MeiliSearchIndexProvider } from '../providers/meilisearch-index.provider';
import { omit } from 'src/utils/omit';
import { JellyfinClientService } from './jellyfin-client.service';
import {
  JELLYFIN_API_ITEMS_EMPTY_RESPONSE,
  JELLYFIN_API_SEARCH_HINTS_EMPTY_RESPONSE,
} from '../jellysearch.constants';
import { getFullItemType } from '../utils/get-full-item-type';
import { JellyfinAPIItemsResponse } from '../interfaces/jellyfin-api-items-response.interface';
import { JellyfinAPISearchHintsResponse } from '../interfaces/jellyfin-api-search-hints-response.interface';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    @Inject(MeiliSearchIndexProvider.provide)
    private readonly meiliSearchIndex: Index<MeiliItem>,

    private readonly jellyfinClientService: JellyfinClientService,
  ) {}

  async search(options: {
    path: string;
    searchTerm: string | undefined;
    limit: number | undefined;
    query: { [key: string]: string | string[] };
    headers: { [key: string]: string | string[] };
    userId: string | undefined;
    authorization: string | undefined;
    legacyToken: string | undefined;
  }): Promise<JellyfinAPIItemsResponse | JellyfinAPISearchHintsResponse> {
    if (!options.authorization) {
      this.logger.warn('Received request without Authorization header');
      return JELLYFIN_API_ITEMS_EMPTY_RESPONSE;
    }

    if (!options.searchTerm || options.path.endsWith('/Genres')) {
      this.logger.log('Proxying non-search request');

      const res = await this.jellyfinClientService.proxyRequest({
        authorization: options.authorization,
        legacyToken: options.legacyToken,
        path: options.path,
        query: options.query,
      });

      if (!res) return JELLYFIN_API_ITEMS_EMPTY_RESPONSE;

      return res;
    }

    // Get all query arguments to pass along to Jellyfin
    // Remove searchTerm since already searched
    // Remove sortBy and sortOrder since we want to display results as Meilisearch return them
    // Remove limit since we are requesting by specific IDs and don't want Jellyfin to remove some of them
    const query = omit(options.query, [
      'searchTerm',
      'SearchTerm',
      'sortBy',
      'SortBy',
      'sortOrder',
      'SortOrder',
      'limit',
      'Limit',
    ]);

    // The default limit for search results as to not request too many IDs from Jellyfin
    // The default limit can't be exceeded but it can be reduced
    let limit = 20;

    // Override the limit if it is less than the value defined above
    if (options.limit && options.limit < limit) limit = options.limit;

    let includeItemTypes: string[] = [];
    if (query.includeItemTypes) {
      includeItemTypes = Array.isArray(query.includeItemTypes)
        ? query.includeItemTypes
        : query.includeItemTypes.split(',');
    }

    const filteredTypes: string[] = [];
    const additionalFilters: string[] = [];

    if (includeItemTypes.length === 0) {
      // Add types if no item types are provided
      if (options.path) {
        // Handle direct endpoints and their types
        if (options.path.endsWith('/Persons'))
          filteredTypes.push('MediaBrowser.Controller.Entities.Person');
        else if (options.path.endsWith('/Artists'))
          filteredTypes.push(
            'MediaBrowser.Controller.Entities.Audio.MusicArtist',
          );
        else if (options.path.endsWith('/AlbumArtists')) {
          filteredTypes.push(
            'MediaBrowser.Controller.Entities.Audio.MusicArtist',
          );
          additionalFilters.push('isFolder = 1'); // Album artists are marked as folder
        } else if (options.path.endsWith('/Genres'))
          filteredTypes.push('MediaBrowser.Controller.Entities.Genre'); // TODO: Handle genre search properly
      }
    } else {
      // Get item type(s) from URL
      for (const includeItemType of includeItemTypes) {
        const type = getFullItemType(includeItemType);

        if (!type) this.logger.warn(`Got invalid type: ${includeItemType}`);
        else filteredTypes.push(type);
      }
    }

    // Retrieve items from Meilisearch
    const items: Pick<MeiliItem, 'guid' | 'name'>[] = [];

    if (filteredTypes.length > 0) {
      // Loop through each requested type and search
      for (const filteredType of filteredTypes) {
        let filter = `type = ${filteredType}`;
        if (additionalFilters.length > 0)
          filter += ` AND ${additionalFilters.join(' AND ')}`;
        const results = await this.meiliSearchIndex.search(options.searchTerm, {
          filter,
          limit,
        });

        items.push(...results.hits);
      }
    } else {
      // Search without filtering the type
      const results = await this.meiliSearchIndex.search(options.searchTerm, {
        limit,
      });
      items.push(...results.hits);
    }

    // Retrieve items from Jellyfin
    if (items.length > 0) {
      this.logger.log(`Proxying search request with ${items.length} results`);

      query['ids'] = items
        .map(({ guid }) => guid.replaceAll('-', ''))
        .join(',');

      if (options.path.endsWith('/Search/Hints')) {
        query['fields'] = 'PrimaryImageAspectRatio'; // Add more fields we need for search hints
      }

      const res = (await this.jellyfinClientService.proxySearchRequest({
        authorization: options.authorization,
        legacyToken: options.legacyToken,
        userId: options.userId,
        query: query,
      })) as JellyfinAPIItemsResponse | null;

      if (options.path.endsWith('/Search/Hints')) {
        if (!res) {
          return JELLYFIN_API_SEARCH_HINTS_EMPTY_RESPONSE;
        } else {
          if (res.TotalRecordCount === 0)
            return JELLYFIN_API_SEARCH_HINTS_EMPTY_RESPONSE;

          for (const item of res.Items) {
            if (item.ImageTags && item.ImageTags.Primary) {
              item.PrimaryImageTag = item.ImageTags.Primary;
              item.ImageTags = undefined;
            }

            if (
              item.ParentBackdropImageTags &&
              item.ParentBackdropImageTags.length > 0
            ) {
              item.BackdropImageTag = item.ParentBackdropImageTags[0];
              item.ParentBackdropImageTags = undefined;
            }

            if (item.BackdropImageTags && item.BackdropImageTags.length > 0) {
              item.BackdropImageTag = item.BackdropImageTags[0];
              item.BackdropImageTags = undefined;
            }

            if (item.AlbumId) {
              item.BackdropImageItemId = item.AlbumId;
            } else if (item.ParentBackdropItemId) {
              item.BackdropImageItemId = item.ParentBackdropItemId;
              item.ParentBackdropItemId = undefined;
            } else {
              item.BackdropImageItemId = item.Id;
            }

            if (item.SeriesName) {
              item.Series = item.SeriesName;
              item.SeriesName = undefined;
            }

            item.ItemId = item.Id; // ItemId is deprecated but still set
            item.IsFolder = undefined;
            item.BackdropImageTags = undefined;
          }

          return {
            SearchHints: res.Items,
            TotalRecordCount: res.TotalRecordCount,
          } satisfies JellyfinAPISearchHintsResponse;
        }
      }

      return res ? res : JELLYFIN_API_ITEMS_EMPTY_RESPONSE;
    }

    this.logger.log('No hits, not proxying');
    return JELLYFIN_API_ITEMS_EMPTY_RESPONSE;
  }
}
