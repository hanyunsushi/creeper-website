# Kreeper & Co CF Runtime

This directory is the local development copy of Cloudflare Worker Version 21:

- `worker.js` and `worker.js.map` are the exported Worker bundle.
- `static/` contains the complete static asset set.
- `wrangler.local.jsonc` wires the bundle to local D1 and R2 emulators.
- `migrations/` creates the local content table required by the Worker.
- `.wrangler/` contains local-only D1/R2 state and is never uploaded.

From the project root, run `pnpm dev` to start the only active local runtime on
`http://localhost:3100/`. The static-only compatibility preview remains
available as `pnpm dev:static` on port 3102.
