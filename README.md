# JellySearch (NestJS)

> **CAUTION**
>
> The search may return results from libraries that the user is not authorised to view. Search results are not checked for user permissions.

This project is a re-implementation of [JellySearch](https://gitlab.com/DomiStyle/jellysearch) project implemented in NestJS (NodeJS).

## How does it work?

JellySearch keeps a separate index of the Jellyfin SQLite database inside of Meilisearch. It keeps the index in sync with Jellyfin with a cronjob.

When a search request is made by a Jellyfin client, the request is forwarded to JellySearch instead of directly to Jellyfin by the reverse proxy.

JellySearch will then search and filter by the input query in Meilisearch and forward the found items to Jellyfin, resulting in a great speed up of search queries.

On a large Jellyfin server this brings the search speed per request down from about 2 seconds to 1 - 150 milliseconds.

As an added bonus, the search is much less prone to not finding results because of typos and also supports searching across multiple fields, e.g. `mr robot`, `how to train your dragon 2010`, `queen a night at the opera`, `brotherhood fullmetal`, `better cal sual` all work.

## Requirements

- Access to `config` folder of Jellyfin Server, for read Jellyfin SQLite database.
- Jellyfin running behind a reverse proxy, for route search request to JellySearch.

## Currently not working

- Audio books and Live TV were not tested
- Genre searches are currently not working and are passed along directly to the Jellyfin server
- If you have an exotic client which can do filtering and searching at the same time, this will probably break things

## Usage

### Docker Compose

```yml
services:
  jellysearch:
    image: jesusgoku/jellysearch-nestjs:latest
    restart: unless-stopped
    volumes:
      - /jellyfin/config:/config:ro
    environment:
      JELLYFIN_URL: http://jellyfin:8096
      MEILI_URL: http://meilisearch:7700
      MEILI_MASTER_KEY: ${MEILI_MASTER_KEY}
      INDEX_CRON: '0 0 0/1 ? * * *'

  meilisearch:
    container_name: meilisearch
    image: getmeili/meilisearch:v1.24
    restart: unless-stopped
    volumes:
      - meili_data:/meili_data
    environment:
      MEILI_MASTER_KEY: ${MEILI_MASTER_KEY}

volumes:
  meili_data:
```

- `/config` should be the same directory that is mounted to your Jellyfin config directory
- `MEILI_MASTER_KEY` can be any random string which is used for authentication between Jellysearch and Meilisearch.
  - Make sure they are identical.
  - Can generate with `openssl rand -hex 32`
- `INDEX_CRON` determines at which interval the index is updated
  - e.g. `0 0-23/2 * * *` for every 2 hours.
  - See the NestJS documentation for valid values: https://docs.nestjs.com/techniques/task-scheduling#declarative-cron-jobs

You might have to set more environment variables if your container names differ:

| Variable            | Description                                                                                                                                                               | Default Value             | Required |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------ | :------- |
| JELLYFIN_URL        | The full URL of your Jellyfin instance                                                                                                                                    | `http://jellyfin:8096`    | No       |
| JELLYFIN_CONFIG_DIR | The directory where you mounted the config folder of your Jellyfin instance                                                                                               | `/config`                 | No       |
| INDEX_CRON          | The cron schedule to run the re-indexing at, will not re-index automatically without it set. See https://docs.nestjs.com/techniques/task-scheduling#declarative-cron-jobs | `null`                    | No       |
| MEILI_URL           | The URL where you Meilisearch instance is reachable                                                                                                                       | `http://meilisearch:7700` | No       |
| MEILI_MASTER_KEY    | The key used to authenticate with Meilisearch                                                                                                                             | `null`                    | Yes      |

### Setting up the reverse proxy

#### Traefik v3

In Traefik you can simply add a new rule to the JellySearch container or equivalent setting in the static config.

```
- traefik.http.routers.jellysearch.rule=Host(`jellyfin.my-server.com`) && (QueryRegexp(`searchTerm`, `(.*?)`) || QueryRegexp(`SearchTerm`, `(.*?)`))
```

**Traefik 3.0 or higher is required since support for QueryRegexp is missing in Traefik 2.0.**

Make sure `jellyfin.my-server.com` is your Jellyfin host and is identical between your Jellyfin and JellySearch containers.

#### Nginx

When using the default nginx Jellyfin config (https://jellyfin.org/docs/general/networking/nginx/), add the following block on the top inside of your Jellyfin `location /` Nginx config block:

```
if ($arg_searchTerm) {
    proxy_pass http://jellysearch:5000;
    break;
}
```

It should look like this:

```
location / {
    # Proxy JellySearch
    if ($arg_searchTerm) {
        proxy_pass http://jellysearch:5000;
        break;
    }

    # Proxy main Jellyfin traffic
    proxy_pass http://$jellyfin:8096;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Protocol $scheme;
    proxy_set_header X-Forwarded-Host $http_host;

    # Disable buffering when the Nginx proxy gets very resource heavy upon streaming
    proxy_buffering off;
}
```

#### Nginx Proxy Manager

On NPM edit the Jellyfin proxy host and add a new custom location on `/`, set the forward hostname/IP and scheme/port to where your Jellyfin instance is running. After that click on the cog and paste the following extra rule:

```
if ($arg_searchTerm) {
    proxy_pass http://jellysearch:5000;
    break;
}
```

#### Caddy

```
jellyfin.my-server.com {
	@jellysearch `query({ 'searchTerm': '*'}) || query({ 'SearchTerm': '*'})`
	reverse_proxy @jellysearch jellysearch:5000
	reverse_proxy jellyfin:8096
}
```

#### Others

In principle any reverse proxy which can redirect certain paths and/or query parameters to a different backend should work.

## Build

### NodeJS

```
npm run build
```

### Docker Image

```
# Build for your host architecture
docker build -t jellysearch-nestjs:latest .

# For a specific architecture
docker buildx build --platform linux/arm64 -t jellysearch-nestjs:arm64 .
docker buildx build --platform linux/amd64 -t jellysearch-nestjs:amd64 .

# Multi-architecture
docker buildx build --platform linux/amd64,linux/arm64 -t jellysearch-nestjs:latest .
```
