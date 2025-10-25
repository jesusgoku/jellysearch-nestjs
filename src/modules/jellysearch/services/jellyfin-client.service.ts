import qs from 'node:querystring';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { JellySearchModuleOptions } from '../interfaces/jellysearch-module-options.interface';
import { JELLYSEARCH_MODULE_OPTIONS_TOKEN } from '../jellysearch.module-definition';

@Injectable()
export class JellyfinClientService {
  private readonly logger = new Logger(JellyfinClientService.name);

  constructor(
    @Inject(JELLYSEARCH_MODULE_OPTIONS_TOKEN)
    private readonly moduleOptions: JellySearchModuleOptions,
  ) {}

  async proxySearchRequest(options: {
    authorization: string;
    legacyToken?: string;
    userId?: string;
    query: { [key: string]: string | string[] };
  }) {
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

    return res.json();
  }

  async proxyRequest(options: {
    authorization: string;
    legacyToken?: string;
    path: string;
    query: { [key: string]: string | string[] };
  }) {
    const headers = {
      Authorization: options.authorization,
    };

    if (options.legacyToken)
      headers['X-Mediabrowser-Token'] = options.legacyToken;

    const res = await fetch(
      `${this.moduleOptions.jellyfinHost}${options.path}?${qs.stringify(options.query)}`,
      {
        headers,
      },
    );

    if (!res.ok) {
      this.logger.error(`Got error from Jellyfin: ${res.status}`);
      this.logger.error(await res.text());

      return null;
    }

    return res.json();
  }

  private getUrl(options: {
    userId?: string;
    query?: { [key: string]: string | string[] };
  }) {
    return options.userId
      ? `${this.moduleOptions.jellyfinHost}/Users/${options.userId}/Items?${qs.stringify(options.query)}`
      : `${this.moduleOptions.jellyfinHost}/Items?${options.query}`;
  }
}
