export interface JellySearchModuleOptions {
  meilisearchApiKey: string;
  meilisearchHost?: string;
  jellyfinConfigFolderPath?: string;
  jellyfinHost?: string;
  indexCronSchedule?: string | null;
}
