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
