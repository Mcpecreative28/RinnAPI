import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const PREFIX = "v1";
const KEY_ENV = "PROVIDER_CREDENTIALS_ENCRYPTION_KEY";

function encryptionKey() {
  const value = process.env[KEY_ENV];
  if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) {
    throw new Error(`${KEY_ENV} must be configured as 32 random bytes in hexadecimal.`);
  }
  return Buffer.from(value, "hex");
}

export function isProviderCredentialEncryptionConfigured() {
  return Boolean(process.env[KEY_ENV] && /^[a-fA-F0-9]{64}$/.test(process.env[KEY_ENV]));
}

/** Encrypt provider credentials before they are persisted. Never log the returned value. */
export function encryptProviderCredentials(credentials: Record<string, string>) {
  if (!credentials || Object.values(credentials).some((value) => typeof value !== "string")) {
    throw new TypeError("Provider credentials must be a string-only object.");
  }
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), nonce);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(credentials), "utf8"), cipher.final()]);
  return [PREFIX, nonce.toString("base64url"), cipher.getAuthTag().toString("base64url"), ciphertext.toString("base64url")].join(".");
}

/** Decrypt credentials only inside server-side provider adapter code. */
export function decryptProviderCredentials(value: string): Record<string, string> {
  const parts = value.split(".");
  if (parts.length !== 4 || parts[0] !== PREFIX || !parts[1] || !parts[2] || !parts[3]) {
    throw new Error("Invalid encrypted provider credentials format.");
  }
  const [, nonceText, tagText, ciphertextText] = parts;
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(nonceText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  const plaintext = Buffer.concat([decipher.update(Buffer.from(ciphertextText, "base64url")), decipher.final()]).toString("utf8");
  const parsed: unknown = JSON.parse(plaintext);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || Object.values(parsed).some((entry) => typeof entry !== "string")) {
    throw new Error("Decrypted provider credentials have an invalid shape.");
  }
  return parsed as Record<string, string>;
}
