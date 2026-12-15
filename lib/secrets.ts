import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { env } from "@/lib/env";

const PREFIX = "v1";

function encryptionKey() {
  const value = env.WEBHOOK_SECRET_ENCRYPTION_KEY;
  if (!value) throw new Error("WEBHOOK_SECRET_ENCRYPTION_KEY belum dikonfigurasi.");
  return Buffer.from(value, "hex");
}

export function isWebhookEncryptionConfigured() {
  return Boolean(env.WEBHOOK_SECRET_ENCRYPTION_KEY);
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
  const [, nonceText, tagText, ciphertextText] = value.split(".");
  if (!nonceText || !tagText || !ciphertextText) throw new Error("Format webhook secret terenkripsi tidak valid.");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(nonceText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextText, "base64url")), decipher.final()]).toString("utf8");
}
