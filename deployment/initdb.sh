#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set=app_password="$CATFAMILY_DB_PASSWORD" <<'SQL'
SET log_min_error_statement = 'panic';
CREATE ROLE catfamily_app LOGIN PASSWORD :'app_password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
ALTER DATABASE catfamily OWNER TO catfamily_app;
GRANT ALL ON SCHEMA public TO catfamily_app;
SQL
