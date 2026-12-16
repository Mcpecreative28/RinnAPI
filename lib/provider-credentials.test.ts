import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { decryptProviderCredentials, encryptProviderCredentials, isProviderCredentialEncryptionConfigured } from "./provider-credentials";

const originalKey = process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY;
const testKey = "0123456789abcdef".repeat(4);

afterEach(() => {
  if (originalKey === undefined) delete process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY;
  else process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY = originalKey;
});

test("encrypts and decrypts provider credentials", () => {
  process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY = testKey;
  const credentials = { serverKey: "mid-server-test", clientKey: "mid-client-test" };
  const encrypted = encryptProviderCredentials(credentials);
  assert.match(encrypted, /^pc1\\./);
  assert.ok(!encrypted.includes(credentials.serverKey));
  assert.deepEqual(decryptProviderCredentials(encrypted), credentials);
});

test("uses a fresh nonce and rejects tampering", () => {
  process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY = testKey;
  const first = encryptProviderCredentials({ secretKey: "same-secret" });
  const second = encryptProviderCredentials({ secretKey: "same-secret" });
  assert.notEqual(first, second);
  const parts = first.split(".");
  parts[3] = `${parts[3][0] === "A" ? "B" : "A"}${parts[3].slice(1)}`;
  assert.throws(() => decryptProviderCredentials(parts.join(".")));
});

test("fails closed when the encryption key is missing or malformed", () => {
  delete process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY;
  assert.equal(isProviderCredentialEncryptionConfigured(), false);
  assert.throws(() => encryptProviderCredentials({ secretKey: "x" }));
  process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY = "invalid";
  assert.equal(isProviderCredentialEncryptionConfigured(), false);
});
