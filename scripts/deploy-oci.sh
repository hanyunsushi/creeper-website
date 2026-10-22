#!/usr/bin/env bash
set -euo pipefail

readonly project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
readonly oci_host="${OCI_HOST:-ubuntu@140.245.43.76}"
readonly oci_root="${OCI_ROOT:-/home/ubuntu/kreeper-website}"
readonly ssh_key="${OCI_SSH_KEY:-$HOME/.ssh/oci-a1-20260730.key}"
readonly ssh_options=(-i "$ssh_key" -o IdentitiesOnly=yes -o BatchMode=yes)

if [[ ! -f "$ssh_key" ]]; then
  printf 'OCI SSH key not found: %s\n' "$ssh_key" >&2
  exit 1
fi

cd "$project_root"
node scripts/verify-canonical-static.mjs
[[ "$oci_root" == /home/ubuntu/kreeper-website ]] || { echo 'Refusing unreviewed deployment directory' >&2; exit 1; }
readonly release_id="$(date -u +%Y%m%dT%H%M%SZ)-$$"
readonly archive="$(mktemp -t website-oci).tar.gz"
trap 'rm -f "$archive" "${archive%.tar.gz}"' EXIT
tar_options=()
if [[ "$(uname -s)" == Darwin ]]; then tar_options+=(--no-xattrs --no-mac-metadata); fi
COPYFILE_DISABLE=1 tar "${tar_options[@]}" -C "$project_root" -czf "$archive" \
  --exclude='._*' \
  --exclude='.DS_Store' \
  --exclude='.env*' \
  app/api \
  app/generated \
  app/lib \
  app/static \
  oci/Dockerfile \
  oci/docker-compose.yml \
  oci/entrypoint.sh \
  oci/server.ts \
  oci/README.md \
  package.json \
  pnpm-lock.yaml
readonly archive_hash="$(shasum -a 256 "$archive" | cut -d ' ' -f1)"
ssh "${ssh_options[@]}" "$oci_host" "umask 077; mkdir -p '$oci_root'; mkdir '$oci_root/.incoming-$release_id'"
scp -q "${ssh_options[@]}" "$archive" "$oci_host:$oci_root/.incoming-$release_id/source.tar.gz"
ssh "${ssh_options[@]}" "$oci_host" bash -s -- "$oci_root" "$release_id" "$archive_hash" <<'REMOTE'
set -euo pipefail
umask 077
root="$1"
release_id="$2"
archive_hash="$3"
stage="$root/.incoming-$release_id"
backup="/home/ubuntu/website-backups/$release_id"
exec 9>"$root/.deploy.lock"
flock -n 9 || { echo 'Another website release is running' >&2; exit 1; }
trap 'rm -rf "$stage"' EXIT
printf '%s  %s\n' "$archive_hash" "$stage/source.tar.gz" | sha256sum --check --status
tar -xzf "$stage/source.tar.gz" -C "$stage"
rm "$stage/source.tar.gz"
test -z "$(find "$stage" -type l -print -quit)"
test -f "$root/oci/.env" || { echo 'Provision OCI server environment before publishing' >&2; exit 1; }
docker volume inspect oci_website_data >/dev/null
test "$(docker inspect kreeper-website --format '{{range .Mounts}}{{if eq .Destination "/app/data"}}{{.Name}}{{end}}{{end}}')" = oci_website_data
sudo -n python3 /usr/local/lib/kreeper-oci-operations/recovery.py website --apply
mkdir -p "$backup"
docker cp kreeper-website:/app/data "$backup/content"
chmod -R go-rwx "$backup"
cp "$root/oci/.env" "$backup/runtime.env"
tar -czf "$backup/runtime.tar.gz" -C "$root" app oci package.json pnpm-lock.yaml
previous_image="$(docker inspect kreeper-website --format '{{.Image}}')"
docker tag "$previous_image" "kreeper-website:rollback-$release_id"
docker build -f "$stage/oci/Dockerfile" -t "kreeper-website:candidate-$release_id" "$stage"
mv "$root/app" "$backup/source-app"
mv "$stage/app" "$root/app"
cp "$stage"/oci/* "$root/oci/"
cp "$stage/package.json" "$stage/pnpm-lock.yaml" "$root/"
docker tag "kreeper-website:candidate-$release_id" kreeper-website:oci
cd "$root/oci"
if ! docker compose -p oci up -d --no-deps --wait --wait-timeout 90 website; then
  docker compose -p oci logs --tail 40 website >&2
  docker tag "$previous_image" kreeper-website:oci
  mv "$root/app" "$stage/failed-app"
  mv "$backup/source-app" "$root/app"
  tar -xzf "$backup/runtime.tar.gz" -C "$root" oci package.json pnpm-lock.yaml
  docker compose -p oci up -d --no-deps --wait --wait-timeout 90 website
  echo 'Release failed; previous website image and source restored' >&2
  exit 1
fi
curl -fsS --max-time 10 http://127.0.0.1:3000/healthz
printf '\n'
docker inspect kreeper-website --format 'image={{.Image}} health={{.State.Health.Status}} restarts={{.RestartCount}}'
test "$(docker inspect kreeper-website --format '{{.Image}}')" = "$(docker image inspect "kreeper-website:candidate-$release_id" --format '{{.Id}}')"
test "$(docker inspect kreeper-website --format '{{range .Mounts}}{{if eq .Destination "/app/data"}}{{.Name}}{{end}}{{end}}')" = oci_website_data
for route in / /docs /contact /api/auth/settings; do
  curl -fsS --max-time 15 "http://127.0.0.1:3000$route" -o /dev/null
done
mapfile -t old_candidates < <(docker image ls 'kreeper-website:candidate-*' --format '{{.Repository}}:{{.Tag}}')
for image_ref in "${old_candidates[@]}"; do
  [[ -n "$image_ref" ]] && docker image rm "$image_ref"
done
mapfile -t website_rollbacks < <(
  docker image ls 'kreeper-website:rollback-*' --format '{{.Repository}}:{{.Tag}}' |
    while IFS= read -r image_ref; do
      created="$(docker image inspect "$image_ref" --format '{{.Created}}')"
      printf '%s\t%s\n' "$created" "$image_ref"
    done | sort -r | cut -f2-
)
for index in "${!website_rollbacks[@]}"; do
  if (( index >= 3 )); then
    docker image rm "${website_rollbacks[$index]}"
  fi
done
docker image prune -f
docker builder prune -af
printf 'Release %s; rollback image kreeper-website:rollback-%s; backup %s\n' "$release_id" "$release_id" "$backup"
REMOTE
