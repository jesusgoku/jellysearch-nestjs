# -- Stage: Base
FROM node:22-alpine AS base

WORKDIR /app

# -- Stage: Build
FROM base AS build

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    npm ci

COPY . .
RUN npm run build

# -- Stage: Production
FROM base AS production

COPY package.json package-lock.json ./
COPY --from=build /app/dist ./dist

RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    npm ci --only=production

ENV NODE_ENV=production

EXPOSE 5000

CMD ["node", "./dist/main.js"]