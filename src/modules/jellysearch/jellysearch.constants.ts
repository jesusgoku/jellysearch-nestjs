import { JellyfinAPIItemsResponse } from './interfaces/jellyfin-api-items-response.interface';
import { JellyfinAPISearchHintsResponse } from './interfaces/jellyfin-api-search-hints-response.interface';

export const JELLYFIN_API_ITEMS_EMPTY_RESPONSE: JellyfinAPIItemsResponse = {
  Items: [],
  TotalRecordCount: 0,
  StartIndex: 0,
};

export const JELLYFIN_API_SEARCH_HINTS_EMPTY_RESPONSE: JellyfinAPISearchHintsResponse =
  {
    SearchHints: [],
    TotalRecordCount: 0,
  };
