# ═══════════════════════════════════════════════════════
# STAGE 1: DEPENDENCIES
# ═══════════════════════════════════════════════════════
FROM node:20-alpine AS deps

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev


# ═══════════════════════════════════════════════════════
# STAGE 2: BUILDER
# ═══════════════════════════════════════════════════════
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


# ═══════════════════════════════════════════════════════
# STAGE 3: PRODUCTION
# ═══════════════════════════════════════════════════════
FROM node:20-alpine AS production

RUN addgroup -S appgroup && \
    adduser -S appuser -G appgroup

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/build ./build

COPY server ./server
COPY package.json ./

ENV NODE_ENV=production

USER appuser

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1

CMD ["node", "server/index.js"]
