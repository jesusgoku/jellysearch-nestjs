import { Controller, Get, Param, Req } from '@nestjs/common';
import type { Request } from 'express';
import { SearchService } from './services/search.service';
import { queryObjects } from 'v8';

@Controller()
export class JellySearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get([
    'Users/:userId/Items',
    'Items',
    'Persons',
    'Artists/AlbumArtists',
    'Artists',
    'Genres',
    'Search/Hints',
  ])
  async search(
    @Req() req: Request,
    @Param('userId') userId: string | undefined,
  ) {
    const limit = (req.query.limit ?? req.query.Limit) as string | undefined;

    const payload = {
      path: req.path,

      searchTerm: (req.query.searchTerm ?? req.query.SearchTerm) as
        | string
        | undefined,

      limit: limit ? parseInt(limit, 10) : undefined,

      query: req.query as { [key: string]: string | string[] },

      headers: req.headers as { [key: string]: string | string[] },

      // Get the user id from either the route or the query
      userId: (userId ?? req.query.userId ?? req.query.UserId) as
        | string
        | undefined,

      // Get authorization from either the real "Authorization" header or from the legacy "X-Emby-Authorization" header
      authorization: (req.headers['x-emby-authorization'] ??
        req.headers.authorization) as string | undefined,

      legacyToken: req.headers['x-mediabrowser-token'] as string | undefined,
    };

    return this.searchService.search(payload);
  }
}
