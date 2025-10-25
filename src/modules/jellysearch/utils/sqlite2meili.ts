import { MeiliItem } from 'src/modules/jellysearch/interfaces/meili-item.interface';
import { SqliteItem } from 'src/modules/jellysearch/interfaces/sqlite-item.interface';

export function sqlite2meili(item: SqliteItem): MeiliItem {
  const SEPARATOR = '|';

  return {
    guid: item.Id,
    type: item.Type,
    parentId: item.ParentId,
    communityRating: item.CommunityRating,
    name: item.Name,
    overview: item.Overview,
    productionYear: item.ProductionYear,
    genres: item.Genres?.split(SEPARATOR) ?? null,
    studios: item.Studios?.split(SEPARATOR) ?? null,
    tags: item.Tags?.split(SEPARATOR) ?? null,
    isFolder: item.IsFolder,
    criticRating: item.CriticRating,
    originalTitle: item.OriginalTitle,
    seriesName: item.SeriesName,
    artists: item.Artists?.split(SEPARATOR) ?? null,
    albumArtists: item.AlbumArtists?.split(SEPARATOR) ?? null,
  };
}
