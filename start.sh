#!/bin/sh
set -eu
# A previous image must never start an unclaimed instance with the new database.
: "${N8N_HOST:?Missing public hostname}" "${N8N_ENCRYPTION_KEY:?Missing encryption key}"
: "${DB_POSTGRESDB_HOST:?Missing database}" "${DB_POSTGRESDB_USER:?Missing database user}"
: "${DB_POSTGRESDB_DATABASE:?Missing database name}" "${DB_POSTGRESDB_PASSWORD:?Missing database password}"
: "${N8N_INSTANCE_OWNER_EMAIL:?Missing owner}" "${N8N_INSTANCE_OWNER_PASSWORD_HASH:?Missing owner hash}"
export N8N_INSTANCE_OWNER_MANAGED_BY_ENV=true
export N8N_EDITOR_BASE_URL="https://$N8N_HOST"
export N8N_WEBHOOK_URL="https://$N8N_HOST/"
export DB_TYPE=postgresdb
export N8N_LISTEN_ADDRESS=0.0.0.0 N8N_PORT="${PORT:-10000}" N8N_DISABLE_UI=false
exec /docker-entrypoint.sh
