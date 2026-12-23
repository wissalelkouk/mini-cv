# 1) Installation des dependances
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm config set fetch-retries 5 && npm config set fetch-retry-mintimeout 20000 \
    && npm config set fetch-retry-maxtimeout 120000 && npm config set fetch-timeout 300000 \
    && for i in 1 2 3; do npm ci && break || { echo "échec npm ci, essai $i"; sleep 20; }; done

# 2) Build de l'application
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG API_URL=http://api:4000
ENV API_URL=$API_URL
ENV NODE_OPTIONS=--max-old-space-size=1024
RUN npm run build

# 3) Image finale, minimale
FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

USER node
EXPOSE 3000
CMD ["node", "server.js"]
