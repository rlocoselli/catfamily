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

-- Optional shared care boards; account backup vaults remain private and separate.
CREATE TABLE IF NOT EXISTS family_boards (
 id uuid PRIMARY KEY, owner_id uuid NOT NULL REFERENCES app_users(id),
 name text NOT NULL, snapshot jsonb NOT NULL, revision integer NOT NULL DEFAULT 1,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS family_members (
 board_id uuid NOT NULL REFERENCES family_boards(id), user_id uuid NOT NULL REFERENCES app_users(id),
 role text NOT NULL CHECK(role IN ('owner','caregiver','viewer')),
 PRIMARY KEY(board_id,user_id)
);
CREATE TABLE IF NOT EXISTS family_invites (
 token_hash text PRIMARY KEY, board_id uuid NOT NULL REFERENCES family_boards(id),
 role text NOT NULL CHECK(role IN ('caregiver','viewer')), expires_at timestamptz NOT NULL,
 used_by uuid REFERENCES app_users(id)
);
CREATE TABLE IF NOT EXISTS family_events (
 board_id uuid NOT NULL REFERENCES family_boards(id), request_id uuid NOT NULL,
 payload_hash text NOT NULL, revision integer NOT NULL,
 PRIMARY KEY(board_id,request_id)
);

-- Explicit Google identity binding. Existing password accounts are never linked by email alone.
ALTER TABLE app_users ADD COLUMN IF NOT EXISTS google_sub text;
CREATE UNIQUE INDEX IF NOT EXISTS app_users_google_sub ON app_users(google_sub) WHERE google_sub IS NOT NULL;
CREATE TABLE IF NOT EXISTS google_challenges (
 cookie_hash text PRIMARY KEY, nonce_hash text NOT NULL,
 account_id uuid REFERENCES app_users(id) ON DELETE CASCADE,
 session_hash text, expires_at timestamptz NOT NULL
);
