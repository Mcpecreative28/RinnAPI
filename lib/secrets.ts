import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const PREFIX = "v1";

function encryptionKey() {
  const value = process.env.WEBHOOK_SECRET_ENCRYPTION_KEY;
  if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) {
    throw new Error("WEBHOOK_SECRET_ENCRYPTION_KEY must be configured as 32 random bytes in hexadecimal.");
  }
  return Buffer.from(value, "hex");
}

export function isWebhookEncryptionConfigured() {
  return Boolean(process.env.WEBHOOK_SECRET_ENCRYPTION_KEY && /^[a-fA-F0-9]{64}$/.test(process.env.WEBHOOK_SECRET_ENCRYPTION_KEY));
}

export function encryptWebhookSecret(plaintext: string) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), nonce);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [PREFIX, nonce.toString("base64url"), tag.toString("base64url"), ciphertext.toString("base64url")].join(".");
}

export function decryptWebhookSecret(value: string) {
  // Backward compatibility for endpoints created before encryption was enabled.
  if (!value.startsWith(`${PREFIX}.`)) return value;
  const parts = value.split(".");
  if (parts.length !== 4 || !parts[1] || !parts[2] || !parts[3]) throw new Error("Invalid encrypted webhook secret format.");
  const [, nonceText, tagText, ciphertextText] = parts;
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(nonceText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextText, "base64url")), decipher.final()]).toString("utf8");
}
