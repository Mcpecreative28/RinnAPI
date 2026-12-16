import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const PREFIX = "pc1";

function key() {
  const value = process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY;
  if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) {
    throw new Error("PROVIDER_CREDENTIALS_ENCRYPTION_KEY must be configured as 32 random bytes in hexadecimal.");
  }
  return Buffer.from(value, "hex");
}

export function isProviderCredentialEncryptionConfigured() {
  return Boolean(process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY && /^[a-fA-F0-9]{64}$/.test(process.env.PROVIDER_CREDENTIALS_ENCRYPTION_KEY));
}

export function encryptProviderCredentials(credentials: Record<string, string>) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), nonce);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(credentials), "utf8"), cipher.final()]);
  return [PREFIX, nonce.toString("base64url"), cipher.getAuthTag().toString("base64url"), ciphertext.toString("base64url")].join(".");
}

export function decryptProviderCredentials(value: string): Record<string, string> {
  const parts = value.split(".");
  if (parts.length !== 4 || parts[0] !== PREFIX || !parts[1] || !parts[2] || !parts[3]) {
    throw new Error("Invalid encrypted provider credential format.");
  }
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(parts[1], "base64url"));
  decipher.setAuthTag(Buffer.from(parts[2], "base64url"));
  const plaintext = Buffer.concat([decipher.update(Buffer.from(parts[3], "base64url")), decipher.final()]).toString("utf8");
  const parsed: unknown = JSON.parse(plaintext);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid provider credential payload.");
  return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
}
