-- Hybrid provider accounts: platform-owned credentials and merchant-owned credentials.
-- Credentials are encrypted by the application with PROVIDER_CREDENTIALS_ENCRYPTION_KEY.
-- This migration deliberately stores no plaintext provider secrets.

CREATE TABLE IF NOT EXISTS platform_provider_accounts (
  id text PRIMARY KEY,
  provider text NOT NULL CHECK (provider IN ('midtrans', 'xendit')),
  environment text NOT NULL CHECK (environment IN ('sandbox', 'production')),
  encrypted_credentials text NOT NULL,
  enabled_methods jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, environment)
);

CREATE TABLE IF NOT EXISTS merchant_provider_accounts (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider text NOT NULL CHECK (provider IN ('midtrans', 'xendit')),
  environment text NOT NULL CHECK (environment IN ('sandbox', 'production')),
  encrypted_credentials text NOT NULL,
  enabled_methods jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, provider, environment)
);

ALTER TABLE charges
  ADD COLUMN IF NOT EXISTS provider text,
  ADD COLUMN IF NOT EXISTS provider_account_id text,
  ADD COLUMN IF NOT EXISTS provider_reference text,
  ADD COLUMN IF NOT EXISTS checkout_url text,
  ADD COLUMN IF NOT EXISTS expires_at timestamptz;

CREATE INDEX IF NOT EXISTS charges_provider_reference_idx
  ON charges(provider, provider_reference)
  WHERE provider_reference IS NOT NULL;

CREATE INDEX IF NOT EXISTS merchant_provider_accounts_user_active_idx
  ON merchant_provider_accounts(user_id, active);

CREATE TABLE IF NOT EXISTS provider_events (
  id text PRIMARY KEY,
  provider text NOT NULL,
  provider_event_id text NOT NULL,
  provider_reference text,
  charge_id text REFERENCES charges(id) ON DELETE SET NULL,
  raw_status text NOT NULL,
  normalized_status text,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  UNIQUE (provider, provider_event_id)
);
