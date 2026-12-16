# Payment provider architecture

Dokumen ini menetapkan kontrak integrasi provider untuk RinnAPI. Tujuannya adalah menjaga API publik tetap stabil walaupun provider, metode pembayaran, atau format callback berbeda.

## Prinsip desain

1. **Satu kontrak internal, banyak adapter.** Route HTTP tidak boleh membuat request Midtrans/Xendit secara langsung.
2. **Provider-specific logic stays at the edge.** Authentication, payload mapping, response parsing, signature verification, and provider status mapping belong in the adapter.
3. **Never claim a payment succeeded from a create response.** A created checkout session is normally `pending`; a verified provider callback or a status inquiry establishes the final state.
4. **Webhook is at-least-once.** Verify, persist, deduplicate, normalize, and only then dispatch events. Duplicate callbacks must be harmless.
5. **Reconciliation is mandatory.** A scheduled worker must query provider status for stale pending payments and resolve missed callbacks.
6. **No fake money movement.** A database row is not proof that a payment was created, settled, or refunded by a provider.

## Provider adapter contract

The future TypeScript contract should expose these operations:

```ts
export type PaymentMethod = "qris" | "va" | "ewallet" | "card";

export type NormalizedPaymentStatus =
  | "pending"
  | "processing"
  | "succeeded"
  | "failed"
  | "expired"
  | "cancelled"
  | "partially_refunded"
  | "refunded";

export interface PaymentProvider {
  readonly id: string;
  readonly capabilities: {
    methods: PaymentMethod[];
    createPayment: boolean;
    retrievePayment: boolean;
    refund: boolean;
    verifyWebhook: boolean;
  };
  createPayment(input: CreateProviderPayment): Promise<ProviderPayment>;
  retrievePayment(providerReference: string): Promise<ProviderPayment>;
  refundPayment?(input: ProviderRefund): Promise<ProviderRefundResult>;
  verifyWebhook(input: ProviderWebhook): Promise<boolean>;
  parseWebhook(input: ProviderWebhook): Promise<NormalizedProviderEvent>;
}
```

Optional operations must be explicit. If a provider does not support refunds for a particular payment method, RinnAPI must return a capability error rather than creating a local refund record.

## Normalized lifecycle

```text
API request
  -> validate amount, currency, method, customer and idempotency key
  -> reserve internal charge ID
  -> select an enabled provider and compatible payment method
  -> call provider with the internal ID as merchant reference
  -> persist provider reference, checkout/QR/VA data and expiry
  -> return a pending charge

Provider callback
  -> verify provider signature/token against the exact raw body
  -> persist delivery and provider event ID
  -> deduplicate event
  -> map provider status to normalized status
  -> update charge using a guarded state transition
  -> enqueue merchant webhook delivery

Reconciliation worker
  -> find stale pending/processing charges
  -> query provider status
  -> apply the same guarded transition path
```

The internal charge ID must be stable and unique at the provider. Provider retries must reuse the same reference and idempotency key whenever the provider supports it.

## Initial provider matrix

| Provider | Payment creation | Status lookup | Webhook verification | Refund |
| --- | --- | --- | --- | --- |
| Midtrans | Planned: Core API / Snap | Planned | Planned: SHA-512 signature | Method-dependent; verify against current official docs |
| Xendit | Planned: Payment Sessions / Payment Request | Planned | Planned: callback token or webhook signature per product | Product- and method-dependent |
| DOKU | Planned: Checkout | Planned | Planned: signed notification | Not enabled until the required product/API is verified |
| iPaymu | Planned: redirect/direct payment | Planned | Planned: provider-specific signature | Not enabled until an official supported endpoint is verified |

This matrix is a roadmap, not a claim that these integrations are already active. Provider API versions, enabled methods, account permissions, and regional requirements must be checked against current official documentation before implementation.

## Status mapping policy

Provider statuses are not interchangeable. Adapters map raw values into the normalized state machine; unknown values must be retained for diagnosis and must never be promoted to `succeeded`.

Examples to validate in sandbox:

- Midtrans `settlement` -> `succeeded`; `capture` is successful only when the fraud result is accepted; `pending`, `deny`, `cancel`, `expire`, `refund`, and `partial_refund` need explicit handling.
- Midtrans notification signature verification now uses the dedicated **Signature Secret Key**. Since 28 October 2026, Midtrans documents this separately from the Server Key; do not keep using the old Server Key for new integrations. Verify the exact concatenation `order_id + status_code + gross_amount + SignatureSecretKey` with SHA-512.
- Xendit Payment Session `ACTIVE` -> `pending`; do not assume session creation means payment completion.
- DOKU and iPaymu mappings must be implemented only from verified product-specific callback/status contracts.

Keep the raw provider status in a private provider-event record for audit and future mapping fixes. Do not expose unreviewed raw payloads to merchant API responses.

## Idempotency and concurrency

- Require `Idempotency-Key` on every money-moving create/refund operation.
- Scope keys by workspace and operation.
- Persist a canonical request hash. Reusing a key with a different request returns `409 idempotency_conflict`.
- Enforce a unique database constraint; application-level read-before-write is not enough under concurrency.
- Refund totals must be calculated while holding a row lock or through an atomic database update. Two concurrent partial refunds must not exceed the captured amount.
- Provider calls need a durable operation record so a network timeout can be reconciled instead of blindly creating a second payment/refund.

## Secrets and logging

- Provider credentials must be encrypted at rest using envelope encryption or a dedicated secret manager. Never reuse a webhook signing secret as a provider credential key.
- RinnAPI webhook endpoint secrets use AES-256-GCM at rest. Set `WEBHOOK_SECRET_ENCRYPTION_KEY` to 32 random bytes encoded as 64 hex characters. Existing plaintext secrets are migrated on their next test delivery.
- Never log authorization headers, API keys, card data, CVV, access tokens, or unredacted provider secrets.
- Store only the minimum raw request/response fields needed for reconciliation and support. Apply retention limits and access controls.
- Never accept PAN/CVV directly. Use provider-hosted checkout or provider tokenization for card flows.
- Webhook verification must use the exact raw request body before JSON parsing.

## Merchant webhook delivery

- Use a signed payload containing a timestamp and event ID.
- Include a delivery ID and stable event ID so consumers can deduplicate.
- Retry only retryable network/5xx failures with bounded exponential backoff and jitter.
- Stop retrying on success or after a configured maximum; expose attempt history and a manual replay action.
- Validate HTTPS destinations and block private, loopback, link-local, and metadata IP ranges. Pin DNS resolution to the validated address at connection time to reduce DNS-rebinding risk.
- Do not follow redirects to unvalidated destinations.

## Test and release gates

Each adapter must have:

1. Unit tests for request mapping, response parsing, status mapping, signature verification, and malformed payloads.
2. HTTP tests with a fake server for success, provider errors, timeouts, and malformed responses.
3. Sandbox proof for create, status lookup, webhook verification, and refund only where the provider officially supports it.
4. Idempotency and duplicate-webhook tests.
5. Reconciliation tests for missed callbacks and stale pending payments.
6. A documented capability matrix; unsupported methods must fail closed.

## Reference research

- [Rute Bayar](https://github.com/pendig/rute-bayar) is a useful open-source reference for Indonesian payment-provider adapters, webhook verification, status normalization, reconciliation, and sandbox evidence. RinnAPI should follow the architectural separation, not copy its implementation.
- [Hyperswitch](https://github.com/juspay/hyperswitch) is a larger Apache-2.0 payments orchestration platform. Its modular connector architecture, routing, retry/recovery, reconciliation, and separation of vault/encryption concerns are useful long-term references. It is Rust-based and much larger than the current RinnAPI foundation; a wholesale rewrite is not justified at this stage.
- [Midtrans Node.js SDK](https://github.com/Midtrans/midtrans-nodejs-client) is the official Node client (MIT). Prefer it or the official provider API documentation for Midtrans-specific request/response contracts instead of inventing payloads.
- [Xendit Node SDK](https://github.com/xendit/xendit-node) is the official TypeScript/Node SDK. Use it for the current Xendit API surface and product-specific types.
- [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) is a separate AI/LLM gateway. Its unified API surface, provider routing, failover, encrypted credentials, and usage tracking are useful general API design references, but its provider logic is unrelated to payments.


## Hybrid credential ownership (decision: C)

RinnAPI supports two distinct credential scopes without mixing their trust boundaries:

- **Platform-owned connections:** credentials belong to the RinnAPI operator and are provided only through server-side environment configuration. They are never stored in merchant rows. Optional environment keys are `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_SIGNATURE_KEY`, `MIDTRANS_IS_PRODUCTION`, `XENDIT_SECRET_KEY`, `XENDIT_WEBHOOK_TOKEN`, and `XENDIT_IS_PRODUCTION`.
- **Merchant-owned connections:** each merchant can register their own Midtrans or Xendit credentials using the authenticated `/api/providers` endpoint. Credentials are encrypted with AES-256-GCM before insertion into `provider_accounts.credentials_ciphertext`; the encryption key is a dedicated `PROVIDER_CREDENTIALS_ENCRYPTION_KEY` and must not be reused for webhook secrets. List responses never return credentials. Deleting a connection removes its encrypted row.
- **Routing policy:** a charge must explicitly resolve to one credential owner (merchant or platform) and one provider before contacting a provider. Never silently fall back to another owner/provider after a timeout or ambiguous provider response: doing so can create duplicate charges. Persist the chosen provider account and stable provider reference on the operation before enabling live traffic.
- **Mode isolation:** test and live credentials are stored as separate connections. Live registration requires an explicit `confirmLive: true`; this is a confirmation guard, not proof that credentials are production credentials.

The credential registry and encryption layer are foundation work only. Provider HTTP adapters, routing policy, webhook endpoints, reconciliation, refund ledger, and sandbox evidence remain separate release gates. Until those are implemented and tested, charge/refund routes must continue returning `503 provider_not_configured`. No platform environment credentials are enabled by default.

### Merchant provider account API

- `GET /api/providers` — list the authenticated merchant's provider connections (metadata only).
- `POST /api/providers` — store a Midtrans or Xendit credential set encrypted at rest. Request bodies are accepted only over HTTPS in deployment.
- `DELETE /api/providers?id=pva_<24 hex chars>` — permanently delete a connection belonging to the current merchant.

The route never returns submitted credentials. Do not log request bodies or attach provider credentials to analytics/error reporting.
