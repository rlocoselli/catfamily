-- Additive v1 schema. Existing browser data is never modified by this migration.
CREATE TABLE IF NOT EXISTS backup_vaults (
  capability_hash text PRIMARY KEY,
  revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0)
);
CREATE TABLE IF NOT EXISTS backup_snapshots (
  capability_hash text NOT NULL REFERENCES backup_vaults(capability_hash),
  revision integer NOT NULL CHECK (revision > 0),
  request_id uuid NOT NULL,
  payload_hash text NOT NULL,
  snapshot jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (capability_hash, revision),
  UNIQUE (capability_hash, request_id)
);

-- Additive account/session schema; legacy capability backups remain untouched.
CREATE TABLE IF NOT EXISTS app_users (
 id uuid PRIMARY KEY,
 email text NOT NULL UNIQUE,
 password_hash text NOT NULL,
 recovery_hash text NOT NULL,
 backup_key text NOT NULL UNIQUE REFERENCES backup_vaults(capability_hash),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS app_sessions (
 token_hash text PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS app_sessions_user ON app_sessions(user_id);
