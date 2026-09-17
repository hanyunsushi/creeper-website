# OCI website runtime

This is the only production publishing path for the website after the OCI cutover.
It serves the canonical static frontend from `app/static` and runs the existing API
handlers with file-backed `current`/`previous` content storage. The existing OCI
Cloudflare Tunnel is configured to proxy the public hostname to `127.0.0.1:3000`.
Public cutover is still pending Cloudflare DNS authorization; the existing Worker
continues to serve the public hostname until DNS and its Worker route are switched.

From the canonical local checkout, publish with:

```bash
pnpm deploy:oci
```

The command validates `app/static`, transfers an allowlisted archive to a staging
directory, checks its SHA-256, and builds the candidate image before replacing
active source. It preserves the server `.env`, backs up content and current source
outside the checkout, tags a rollback image, and recreates only the website service
with `docker compose -p oci ... --no-deps --wait`. A failed health gate restores the
previous image and source. It never modifies DNS, Worker routes, or Sub2API services.
`OCI_HOST` and `OCI_SSH_KEY` may override connection details; the destination directory
is restricted to `/home/ubuntu/kreeper-website` to prevent accidental deletion.

```bash
cd /home/ubuntu/kreeper-website/oci
docker compose -p oci ps
curl -fsS http://127.0.0.1:3000/healthz
```

The content file and its `.previous.json` companion live in the Docker named volume
`oci_website_data`. The Resend key is injected as a host-only Docker secret and is not
stored in Git.

Cloudflare Worker, D1, R2, and recovery exports must remain intact until public
cutover and authenticated business-flow verification are complete. Future routine
publishing is OCI-only; Cloudflare DNS/Tunnel can remain the transport layer.
