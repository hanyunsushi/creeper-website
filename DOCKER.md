# Docker Deployment

This project is configured as a production Next.js standalone container.

## Start

```bash
docker compose up -d --build
```

Open:

```text
http://localhost:3000
```

## Stop

```bash
docker compose down
```

## Logs

```bash
docker compose logs -f website
```

## Environment

If you need a different local port or the contact form email credentials:

```bash
cp .env.example .env
```

Then edit `.env`.

Useful values:

```env
APP_PORT=3000
EMAIL_USER=
EMAIL_PASS=
```

## Rebuild After Code Changes

```bash
docker compose up -d --build
```
