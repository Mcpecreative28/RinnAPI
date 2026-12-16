import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { decryptProviderCredentials, encryptProviderCredentials, isProviderCredentialEncryptionConfigured } from "./provider-secrets";

const original = process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY;
const key = "a".repeat(64);

afterEach(() => {
  if (original === undefined) delete process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY;
  else process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY = original;
});

test("encrypts and decrypts provider credentials", () => {
  process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY = key;
  const credentials = { serverKey: "sandbox-secret", clientKey: "client-secret" };
  const encrypted = encryptProviderCredentials(credentials);
  assert.match(encrypted, /^v1\./);
  assert.notEqual(encrypted, JSON.stringify(credentials));
  assert.deepEqual(decryptProviderCredentials(encrypted), credentials);
});

test("uses a fresh nonce for each encryption", () => {
  process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY = key;
  const credentials = { serverKey: "same-secret" };
  assert.notEqual(encryptProviderCredentials(credentials), encryptProviderCredentials(credentials));
});

test("rejects tampered ciphertext", () => {
  process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY = key;
  const encrypted = encryptProviderCredentials({ serverKey: "secret" });
  assert.throws(() => decryptProviderCredentials(encrypted.slice(0, -2) + "xx"));
});

test("fails closed when the dedicated key is missing", () => {
  delete process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY;
  assert.equal(isProviderCredentialEncryptionConfigured(), false);
  assert.throws(() => encryptProviderCredentials({ serverKey: "secret" }), /PROVIDER_CREDENTIALS_ENCRYPTION_KEY/);
});

test("rejects non-string credential values", () => {
  process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY = key;
  assert.throws(() => encryptProviderCredentials({ serverKey: 123 as unknown as string }), /string-only/);
});
