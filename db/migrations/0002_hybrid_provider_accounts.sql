DO $$ BEGIN
  CREATE TYPE payment_provider AS ENUM ('midtrans', 'xendit');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE provider_account_mode AS ENUM ('test', 'live');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS provider_accounts (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider payment_provider NOT NULL,
  label text NOT NULL,
  mode provider_account_mode NOT NULL DEFAULT 'test',
  credentials_ciphertext text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS provider_accounts_user_provider_idx ON provider_accounts(user_id, provider);
CREATE INDEX IF NOT EXISTS provider_accounts_user_active_idx ON provider_accounts(user_id, active);
