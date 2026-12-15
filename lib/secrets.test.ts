import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { decryptWebhookSecret, encryptWebhookSecret, isWebhookEncryptionConfigured } from "./secrets";

const originalKey = process.env.WEBHOOK_SECRET_ENCRYPTION_KEY;
const testKey = "0123456789abcdef".repeat(4);

afterEach(() => {
  if (originalKey === undefined) delete process.env.WEBHOOK_SECRET_ENCRYPTION_KEY;
  else process.env.WEBHOOK_SECRET_ENCRYPTION_KEY = originalKey;
});

test("encrypts and decrypts a webhook secret", () => {
  process.env.WEBHOOK_SECRET_ENCRYPTION_KEY = testKey;
  const secret = "whsec_sensitive_value";
  const encrypted = encryptWebhookSecret(secret);
  assert.notEqual(encrypted, secret);
  assert.match(encrypted, /^v1\./);
  assert.equal(decryptWebhookSecret(encrypted), secret);
});

test("uses a fresh nonce for each encryption", () => {
  process.env.WEBHOOK_SECRET_ENCRYPTION_KEY = testKey;
  const first = encryptWebhookSecret("same-secret");
  const second = encryptWebhookSecret("same-secret");
  assert.notEqual(first, second);
});

test("rejects tampered ciphertext", () => {
  process.env.WEBHOOK_SECRET_ENCRYPTION_KEY = testKey;
  const encrypted = encryptWebhookSecret("secret");
  const parts = encrypted.split(".");
  parts[3] = `${parts[3][0] === "A" ? "B" : "A"}${parts[3].slice(1)}`;
  assert.throws(() => decryptWebhookSecret(parts.join(".")));
});

test("keeps legacy plaintext secrets readable during migration", () => {
  assert.equal(decryptWebhookSecret("legacy-secret"), "legacy-secret");
});

test("reports missing or malformed encryption keys", () => {
  delete process.env.WEBHOOK_SECRET_ENCRYPTION_KEY;
  assert.equal(isWebhookEncryptionConfigured(), false);
  assert.throws(() => encryptWebhookSecret("secret"));
  process.env.WEBHOOK_SECRET_ENCRYPTION_KEY = "not-a-key";
  assert.equal(isWebhookEncryptionConfigured(), false);
});
