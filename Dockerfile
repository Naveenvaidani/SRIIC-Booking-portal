# Stage 1: Dependencies
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Enable pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy dependency manifests
COPY package.json pnpm-lock.yaml ./

# Install dependencies strictly from lockfile
RUN pnpm install --frozen-lockfile

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Set environment for clean root-level deployment in Docker
ENV NODE_ENV=production
ENV NEXT_PUBLIC_BASE_PATH=""

# Build Next.js static export
RUN pnpm run build

# Stage 3: Production Nginx Server (Ultra-lightweight ~25MB)
FROM nginx:alpine AS runner
WORKDIR /usr/share/nginx/html

# Clean default static assets
RUN rm -rf ./*

# Copy custom optimized Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy Next.js static output from builder stage
COPY --from=builder /app/out ./

# Expose HTTP port
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
