ALTER TABLE users ADD COLUMN password_params jsonb;
ALTER TABLE users ADD COLUMN usage_counters jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE store_state (
  id integer PRIMARY KEY,
  version bigint NOT NULL
);
INSERT INTO store_state (id, version) VALUES (1, 1);

CREATE TABLE rate_limits (
  bucket text NOT NULL,
  key text NOT NULL,
  count integer NOT NULL,
  reset_at timestamptz NOT NULL,
  PRIMARY KEY (bucket, key)
);
CREATE INDEX rate_limits_reset_at ON rate_limits (reset_at);

ALTER TABLE store_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
