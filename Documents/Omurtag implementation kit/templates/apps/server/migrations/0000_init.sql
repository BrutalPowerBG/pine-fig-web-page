-- MVP schema v0. Amounts are integer milli-units; rates are milli-units per hour.
-- Never edit this file after it has been applied anywhere; add 0001_*.sql instead.

CREATE TABLE schema_migrations (
  name        text PRIMARY KEY,
  applied_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE content_revisions (
  rev           text PRIMARY KEY,           -- sha256 of canonical JSON
  body          jsonb NOT NULL,
  effective_at  timestamptz NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE world (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text NOT NULL,
  seed        bigint NOT NULL,
  content_rev text NOT NULL REFERENCES content_revisions(rev),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- The per-world lock row of the write path (§4.3).
CREATE TABLE world_clock (
  world_id   bigint PRIMARY KEY REFERENCES world(id),
  watermark  timestamptz NOT NULL
);

CREATE TABLE account (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username    text NOT NULL UNIQUE,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE empire (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  world_id    bigint NOT NULL REFERENCES world(id),
  account_id  bigint NOT NULL REFERENCES account(id),
  name        text NOT NULL,
  UNIQUE (world_id, account_id)
);

CREATE TABLE hex (
  world_id  bigint NOT NULL REFERENCES world(id),
  hex_id    bigint NOT NULL,                  -- axial (q,r) packed by the generator
  q         int NOT NULL,
  r         int NOT NULL,
  terrain   text NOT NULL,
  PRIMARY KEY (world_id, hex_id)
);

CREATE TABLE town (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  world_id         bigint NOT NULL REFERENCES world(id),
  empire_id        bigint NOT NULL REFERENCES empire(id),
  hex_id           bigint NOT NULL,
  name             text NOT NULL,
  labour_permille  int NOT NULL DEFAULT 500 CHECK (labour_permille BETWEEN 0 AND 1000),
  FOREIGN KEY (world_id, hex_id) REFERENCES hex(world_id, hex_id)
);

CREATE TABLE hex_claims (
  world_id  bigint NOT NULL,
  hex_id    bigint NOT NULL,
  town_id   bigint NOT NULL REFERENCES town(id),
  UNIQUE (world_id, hex_id),
  FOREIGN KEY (world_id, hex_id) REFERENCES hex(world_id, hex_id)
);

CREATE TABLE town_resource (
  town_id   bigint NOT NULL REFERENCES town(id),
  resource  text NOT NULL,
  amount    bigint NOT NULL CHECK (amount >= 0),
  rate      bigint NOT NULL,
  since     timestamptz NOT NULL,
  PRIMARY KEY (town_id, resource)
);

CREATE TABLE building (
  town_id   bigint NOT NULL REFERENCES town(id),
  kind      text NOT NULL,
  level     int NOT NULL CHECK (level >= 0),
  PRIMARY KEY (town_id, kind)
);

CREATE TABLE build_queue (
  town_id      bigint NOT NULL REFERENCES town(id),
  position     int NOT NULL CHECK (position BETWEEN 0 AND 2),  -- 0 = active (DECISIONS D7)
  kind         text NOT NULL,
  target_level int NOT NULL,
  paid         jsonb NOT NULL,              -- {resource: milli-units} for refunds
  content_rev  text NOT NULL REFERENCES content_revisions(rev),
  started_at   timestamptz,
  PRIMARY KEY (town_id, position)
);

CREATE TABLE scheduled_events (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  world_id     bigint NOT NULL REFERENCES world(id),
  due_at       timestamptz NOT NULL,
  phase        smallint NOT NULL,           -- DECISIONS D2
  seq          bigint NOT NULL,
  kind         text NOT NULL,
  payload      jsonb NOT NULL,
  content_rev  text NOT NULL REFERENCES content_revisions(rev),
  status       text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done', 'cancelled')),
  resolved_at  timestamptz
);
CREATE INDEX scheduled_events_due ON scheduled_events (world_id, due_at, phase, seq) WHERE status = 'pending';
CREATE SEQUENCE scheduled_events_seq;

CREATE TABLE ledger_entries (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  world_id    bigint NOT NULL REFERENCES world(id),
  town_id     bigint REFERENCES town(id),
  resource    text NOT NULL,
  delta       bigint NOT NULL,
  reason      text NOT NULL,
  command_id  bigint,
  event_id    bigint,
  at          timestamptz NOT NULL
);

CREATE FUNCTION ledger_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'ledger_entries is append-only';
END $$;
CREATE TRIGGER ledger_no_update BEFORE UPDATE OR DELETE ON ledger_entries
  FOR EACH ROW EXECUTE FUNCTION ledger_append_only();

CREATE TABLE idempotency (
  account_id    bigint NOT NULL REFERENCES account(id),
  key           uuid NOT NULL,
  payload_hash  text NOT NULL,
  response      jsonb NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, key)
);

CREATE TABLE command_log (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  world_id    bigint NOT NULL REFERENCES world(id),
  account_id  bigint NOT NULL REFERENCES account(id),
  command     jsonb NOT NULL,
  ok          boolean NOT NULL,
  reason      text,
  at          timestamptz NOT NULL
);

CREATE TABLE outbox (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  world_id    bigint NOT NULL REFERENCES world(id),
  topic       text NOT NULL,
  payload     jsonb NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  sent_at     timestamptz
);

CREATE TABLE executor_lease (
  name        text PRIMARY KEY,
  holder      text NOT NULL,
  token       bigint NOT NULL DEFAULT 0,
  expires_at  timestamptz NOT NULL
);
