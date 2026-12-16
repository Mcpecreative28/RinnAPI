import { createHash } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createMidtransProvider, MidtransApiError } from "./midtrans-provider";

const serverKey = "SB-Mid-server-test-key";
const signatureKey = "signature-secret-for-tests";

test("Midtrans creates a QRIS payment using sandbox Core API", async () => {
  let requestedUrl = "";
  let requestedInit: RequestInit | undefined;
  const provider = createMidtransProvider({
    serverKey,
    signatureKey,
    fetcher: async (input, init) => {
      requestedUrl = String(input);
      requestedInit = init;
      return new Response(JSON.stringify({
        order_id: "ch_test_123",
        transaction_id: "txn_123",
        transaction_status: "pending",
        actions: [{ name: "generate-qr-code", url: "https://example.test/qr.png" }],
      }), { status: 200, headers: { "content-type": "application/json" } });
    },
  });
  const result = await provider.createPayment({
    reference: "ch_test_123",
    amount: 25000,
    currency: "IDR",
    method: "qris",
    notificationUrl: "https://rinnapi.vercel.app/api/webhooks/midtrans",
  });
  assert.equal(requestedUrl, "https://api.sandbox.midtrans.com/v2/charge");
  assert.equal(result.providerReference, "txn_123");
  assert.equal(result.status, "pending");
  assert.equal(result.qrUrl, "https://example.test/qr.png");
  assert.equal(provider.capabilities.refund, false);
  assert.equal((requestedInit?.headers as Record<string, string>).Authorization, `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`);
  const body = JSON.parse(String(requestedInit?.body)) as { transaction_details: { gross_amount: number } };
  assert.equal(body.transaction_details.gross_amount, 25000);
});

test("Midtrans rejects virtual account until bank selection is modeled", async () => {
  const provider = createMidtransProvider({ serverKey, signatureKey, fetcher: async () => {
    throw new Error("fetch must not be called");
  } });
  await assert.rejects(() => provider.createPayment({
    reference: "ch_test_va",
    amount: 10000,
    currency: "IDR",
    method: "va",
    notificationUrl: "https://example.test/webhook",
  }), /bank selection/);
});

test("Midtrans provider errors do not expose response payloads", async () => {
  const provider = createMidtransProvider({
    serverKey,
    signatureKey,
    fetcher: async () => new Response(JSON.stringify({ status_code: "401", message: "secret detail" }), { status: 401 }),
  });
  await assert.rejects(
    () => provider.retrievePayment("ch_test_123"),
    (error: unknown) => error instanceof MidtransApiError && error.status === 401 && error.message.includes("Check the provider dashboard") && !error.message.includes("secret detail"),
  );
});

test("Midtrans webhook verification uses the dedicated signature key", async () => {
  const orderId = "ch_test_123";
  const statusCode = "200";
  const grossAmount = "25000.00";
  const signature = createHash("sha512").update(`${orderId}${statusCode}${grossAmount}${signatureKey}`).digest("hex");
  const rawBody = new TextEncoder().encode(JSON.stringify({
    order_id: orderId,
    status_code: statusCode,
    gross_amount: grossAmount,
    signature_key: signature,
    transaction_id: "txn_123",
    transaction_status: "settlement",
    transaction_time: "2026-12-16 09:00:00",
  }));
  const provider = createMidtransProvider({ serverKey, signatureKey });
  const webhook = { rawBody, headers: new Headers() };
  assert.equal(await provider.verifyWebhook(webhook), true);
  const event = await provider.parseWebhook(webhook);
  assert.equal(event?.paymentReference, orderId);
  assert.equal(event?.status, "succeeded");
  assert.ok(event?.eventId);
  assert.equal(await provider.verifyWebhook({ rawBody: new TextEncoder().encode("{}"), headers: new Headers() }), false);
});

test("Midtrans status lookup URL-encodes the merchant reference", async () => {
  let requestedUrl = "";
  const provider = createMidtransProvider({
    serverKey,
    signatureKey,
    fetcher: async (input) => {
      requestedUrl = String(input);
      return new Response(JSON.stringify({ order_id: "ref/with space", transaction_id: "txn_2", transaction_status: "settlement" }), { status: 200 });
    },
  });
  const result = await provider.retrievePayment("ref/with space");
  assert.equal(requestedUrl, "https://api.sandbox.midtrans.com/v2/ref%2Fwith%20space/status");
  assert.equal(result.status, "succeeded");
});
