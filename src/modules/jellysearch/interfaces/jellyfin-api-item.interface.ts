export interface JellyfinAPIItem {
  // For items
  ImageTags?: { [key: string]: string };
  BackdropImageTags?: string[];
  ParentBackdropImageTags?: string[];
  ParentBackdropItemId?: string;
  SeriesName?: string;

  // For hints
  ItemId?: string;

  PrimaryImageTag?: string;
  BackdropImageTag?: string;
  BackdropImageItemId?: string;

  Series?: string;

  // For both
  Id?: string;
  Name?: string;

  Type?: string;
  IsFolder?: boolean;
  RunTimeTicks?: number;
  MediaType?: string;

  IndexNumber?: number;
  ParentIndexNumber?: number;
  ProductionYear?: number;

  Album?: string;
  AlbumId?: string;
  AlbumArtist?: string;
  Artists?: string[];

  ChannelId?: string;

  PrimaryImageAspectRatio?: number;
}
