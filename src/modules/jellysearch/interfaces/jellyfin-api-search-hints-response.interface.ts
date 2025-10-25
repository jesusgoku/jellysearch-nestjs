import { JellyfinAPIItem } from './jellyfin-api-item.interface';

export interface JellyfinAPISearchHintsResponse {
  SearchHints: JellyfinAPIItem[];
  TotalRecordCount: number;
}
