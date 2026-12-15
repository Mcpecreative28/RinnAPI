import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { mapMidtransStatus, verifyMidtransSignature } from "./midtrans";

test("maps Midtrans settlement and accepted capture to succeeded", () => {
  assert.equal(mapMidtransStatus("settlement"), "succeeded");
  assert.equal(mapMidtransStatus("capture", "accept"), "succeeded");
});

test("does not treat unaccepted capture as succeeded", () => {
  assert.equal(mapMidtransStatus("capture", "challenge"), "processing");
});

test("maps failure, expiry, cancellation and refunds", () => {
  assert.equal(mapMidtransStatus("deny"), "failed");
  assert.equal(mapMidtransStatus("expire"), "expired");
  assert.equal(mapMidtransStatus("cancel"), "cancelled");
  assert.equal(mapMidtransStatus("partial_refund"), "partially_refunded");
  assert.equal(mapMidtransStatus("refund"), "refunded");
});

test("unknown provider status stays unmapped", () => {
  assert.equal(mapMidtransStatus("new_provider_state"), null);
});

test("verifies the Midtrans SHA-512 notification signature", () => {
  const signatureSecretKey = "sandbox-signature-secret";
  const orderId = "order-123";
  const statusCode = "200";
  const grossAmount = "15000.00";
  const signature = createHash("sha512").update(orderId + statusCode + grossAmount + signatureSecretKey).digest("hex");
  assert.equal(verifyMidtransSignature({ order_id: orderId, status_code: statusCode, gross_amount: grossAmount, signature_key: signature }, signatureSecretKey), true);
});

test("rejects an invalid Midtrans signature", () => {
  assert.equal(verifyMidtransSignature({ order_id: "order-123", status_code: "200", gross_amount: "15000.00", signature_key: "0".repeat(128) }, "signature-secret"), false);
  assert.equal(verifyMidtransSignature({ order_id: "order-123", status_code: "200", gross_amount: "15000.00", signature_key: "invalid" }, "signature-secret"), false);
  assert.equal(verifyMidtransSignature({ order_id: "order-123", status_code: "200", gross_amount: 15000, signature_key: "0".repeat(128) }, "signature-secret"), false);
});
