import { ItemType } from './item-type.interface';

export interface SqliteItem {
  Id: string;
  Type: ItemType | null;
  ParentId: string | null; // 'F1ABA998-CB47-C50E-F59D-4D8B929638CC';
  CommunityRating: number | null; // 7.070000171661377;
  Name: string | null;
  Overview: string | null;
  ProductionYear: number | null; // 1983;
  Genres: string | null; // 'Suspense|Ciencia ficción|Drama';
  Studios: string | null; // 'Sherwood Productions|United Artists';
  Tags: string | null; // 'artificial intelligence (a.i.)|computer|government|hacker|video game|cold war|fbi|prosecution|norad|nuclear threat|paranoid|tense|hopeful';
  IsFolder: number | null; // 0;
  CriticRating: number; // 93;
  OriginalTitle: string | null;
  SeriesName: string | null;
  Artists: string | null;
  AlbumArtists: string | null;
}
