# Canonical frontend source

`app/static/` is the only approved frontend asset source for local port `3100` and the OCI website runtime.

- `cf-runtime/static` does not exist, including as a compatibility symlink.
- `app/api/`, `app/lib/`, `app/generated/`, and `oci/server.ts` provide the OCI backend.
- `cf-runtime/` remains the existing local preview wrapper; it is not another frontend.
- Do not rebuild the frontend from the legacy Next page tree or use `.open-next` assets.
- Docs portal output changes must cover all five docs routes and both HTML/Flight references. `node scripts/sync-docs-portal.mjs --patch` emits an `apply_patch` patch; run without `--patch` to check that outputs are current. It preserves each page's existing content instead of rebuilding the homepage.
- Run `pnpm verify:oci` before release and `pnpm deploy:oci` to publish to OCI.
- Public DNS cutover status is recorded in the project authority, not inferred from a successful container build.
