# ---- stage 1: build ----
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
# Use npm install (not ci) so new packages are resolved even if lock file is stale
RUN npm install

COPY . .
RUN npm run build

# ---- stage 2: run ----
FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY --from=builder /app/dist ./dist
COPY src ./src
COPY tsconfig.json ./
COPY nest-cli.json ./

EXPOSE 3000

# Seed is idempotent (skips if users already exist), then start the API
CMD ["sh", "-c", \
  "npx ts-node -r tsconfig-paths/register src/seed/seed.ts && node dist/main"]
