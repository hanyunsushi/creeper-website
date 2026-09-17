#!/bin/sh
set -eu

if [ -r /run/secrets/website_resend_api_key ]; then
  install -o node -g node -m 0400 /run/secrets/website_resend_api_key /tmp/website-resend-api-key
  export RESEND_API_KEY_FILE=/tmp/website-resend-api-key
fi

exec su -p -s /bin/sh node -c 'exec node_modules/.bin/tsx oci/server.ts'
