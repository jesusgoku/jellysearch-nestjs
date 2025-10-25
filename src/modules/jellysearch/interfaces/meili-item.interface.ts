import { ItemType } from './item-type.interface';

export interface MeiliItem {
  guid: string;
  type: ItemType | null;
  parentId: string | null; // 'F1ABA998-CB47-C50E-F59D-4D8B929638CC';
  communityRating: number | null; // 7.070000171661377;
  name: string | null;
  overview: string | null;
  productionYear: number | null; // 1983;
  genres: string[] | null; // 'Suspense|Ciencia ficción|Drama';
  studios: string[] | null; // 'Sherwood Productions|United Artists';
  tags: string[] | null; // 'artificial intelligence (a.i.)|computer|government|hacker|video game|cold war|fbi|prosecution|norad|nuclear threat|paranoid|tense|hopeful';
  isFolder: number | null; // 0;
  criticRating: number; // 93;
  originalTitle: string | null;
  seriesName: string | null;
  artists: string[] | null;
  albumArtists: string[] | null;
}
