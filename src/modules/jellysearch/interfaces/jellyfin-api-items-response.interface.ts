import { JellyfinAPIItem } from './jellyfin-api-item.interface';

export interface JellyfinAPIItemsResponse {
  Items: JellyfinAPIItem[];
  TotalRecordCount: number;
  StartIndex: number;
}
