import qs from 'node:querystring';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { JellySearchConfig } from '../interfaces/jellysearch-config.interface';
import { JellySearchConfigProvider } from '../providers/jellysearch-config.provider';
import { JellyfinAPISearchHintsResponse } from '../interfaces/jellyfin-api-search-hints-response.interface';
import { JellyfinAPIItemsResponse } from '../interfaces/jellyfin-api-items-response.interface';

@Injectable()
export class JellyfinClientService {
  private readonly logger = new Logger(JellyfinClientService.name);

  constructor(
    @Inject(JellySearchConfigProvider.provide)
    private readonly jellySearchConfig: JellySearchConfig,
  ) {}

  async proxySearchRequest(options: {
    authorization: string;
    legacyToken?: string;
    userId?: string;
    query: { [key: string]: string | string[] };
  }): Promise<
    JellyfinAPIItemsResponse | JellyfinAPISearchHintsResponse | null
  > {
    const headers = {
      Authorization: options.authorization,
    };

    if (options.legacyToken)
      headers['X-Mediabrowser-Token'] = options.legacyToken;

    const res = await fetch(
      this.getUrl({ userId: options.userId, query: options.query }),
      {
        headers,
      },
    );

    if (!res.ok) {
      this.logger.error(`Got error from Jellyfin: ${res.status}`);
      this.logger.error(await res.text());
      this.logger.error(res.url);

      return null;
    }

    return res.json() as Promise<
      JellyfinAPIItemsResponse | JellyfinAPISearchHintsResponse
    >;
  }

  async proxyRequest(options: {
    authorization: string;
    legacyToken?: string;
    path: string;
    query: { [key: string]: string | string[] };
  }): Promise<
    JellyfinAPIItemsResponse | JellyfinAPISearchHintsResponse | null
  > {
    const headers = {
      Authorization: options.authorization,
    };

    if (options.legacyToken)
      headers['X-Mediabrowser-Token'] = options.legacyToken;

    const res = await fetch(
      `${this.jellySearchConfig.jellyfinHost}${options.path}?${qs.stringify(options.query)}`,
      {
        headers,
      },
    );

    if (!res.ok) {
      this.logger.error(`Got error from Jellyfin: ${res.status}`);
      this.logger.error(await res.text());

      return null;
    }

    return res.json() as Promise<
      JellyfinAPIItemsResponse | JellyfinAPISearchHintsResponse
    >;
  }

  private getUrl(options: {
    userId?: string;
    query?: { [key: string]: string | string[] };
  }) {
    return options.userId
      ? `${this.jellySearchConfig.jellyfinHost}/Users/${options.userId}/Items?${qs.stringify(options.query)}`
      : `${this.jellySearchConfig.jellyfinHost}/Items?${qs.stringify(options.query)}`;
  }
}
