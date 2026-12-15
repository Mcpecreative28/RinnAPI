import { createHash, timingSafeEqual } from "node:crypto";
import type { NormalizedPaymentStatus } from "./types";

export type MidtransNotification = {
  order_id?: unknown;
  status_code?: unknown;
  gross_amount?: unknown;
  signature_key?: unknown;
  transaction_id?: unknown;
  transaction_status?: unknown;
  fraud_status?: unknown;
  transaction_time?: unknown;
};

export function mapMidtransStatus(transactionStatus: unknown, fraudStatus?: unknown): NormalizedPaymentStatus | null {
  if (typeof transactionStatus !== "string") return null;
  const status = transactionStatus.trim().toLowerCase();
  const fraud = typeof fraudStatus === "string" ? fraudStatus.trim().toLowerCase() : "";
  switch (status) {
    case "pending": return "pending";
    case "settlement": return "succeeded";
    case "capture": return fraud === "accept" ? "succeeded" : "processing";
    case "deny":
    case "failure": return "failed";
    case "cancel": return "cancelled";
    case "expire": return "expired";
    case "refund": return "refunded";
    case "partial_refund": return "partially_refunded";
    default: return null;
  }
}

export function verifyMidtransSignature(notification: MidtransNotification, signatureSecretKey: string) {
  const orderId = notification.order_id;
  const statusCode = notification.status_code;
  const grossAmount = notification.gross_amount;
  const signature = notification.signature_key;
  if (!signatureSecretKey || typeof orderId !== "string" || typeof statusCode !== "string" || (typeof grossAmount !== "string" && typeof grossAmount !== "number") || typeof signature !== "string" || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = createHash("sha512").update(`${orderId}${statusCode}${String(grossAmount)}${signatureSecretKey}`).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}
