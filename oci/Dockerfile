# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.1 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY app/api ./app/api
COPY app/generated ./app/generated
COPY app/lib ./app/lib
COPY app/static ./app/static
COPY oci/server.ts ./oci/server.ts
COPY oci/entrypoint.sh /usr/local/bin/oci-entrypoint

RUN chmod 0755 /usr/local/bin/oci-entrypoint && mkdir -p /app/data && chown -R node:node /app

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/healthz').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["/usr/local/bin/oci-entrypoint"]
