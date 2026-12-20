# 1) Dépendances de production et client Prisma
FROM node:22-bookworm-slim AS deps
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm config set fetch-retries 5 && npm config set fetch-retry-mintimeout 20000 \
    && npm config set fetch-retry-maxtimeout 120000 \
    && for i in 1 2 3; do npm ci --omit=dev && break || { echo "échec npm ci, essai $i"; sleep 15; }; done
COPY prisma ./prisma
RUN npx prisma generate

# 2) Image finale
FROM node:22-bookworm-slim AS run
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/prisma ./prisma
COPY package*.json ./
COPY src ./src
USER node
EXPOSE 4000
CMD ["sh", "-c", "npx prisma migrate deploy && node --import ./src/tracing.js src/server.js"]
