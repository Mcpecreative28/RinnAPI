# Hybrid payment provider rollout

## Decision

RinnAPI uses a hybrid ownership model:

- **Platform accounts** are configured by the RinnAPI operator and can serve merchants who choose platform routing.
- **Merchant accounts** are configured by each merchant in their own workspace.
- Each charge records the selected provider account so later status checks, refunds, and reconciliation use the same account.
- A merchant-owned account takes precedence only when the merchant explicitly selects it and it supports the requested payment method. Platform routing is an explicit fallback, not a silent credential substitution.

## Isolation and credential handling

- Provider credentials are encrypted at rest with AES-256-GCM.
- The encryption key is dedicated: `PROVIDER_CREDENTIALS_ENCRYPTION_KEY`. It must not be the webhook encryption key.
- Use separate credentials and provider accounts for sandbox and production.
- Decryption happens only in server-side provider adapter code. Credentials are never returned by API routes, logged, or included in client props.
- Rotating the encryption key requires a controlled re-encryption operation before the old key is retired.
- A provider account is disabled by default until credentials are validated with a non-money-moving account/configuration check.

## Routing rules

1. Resolve the API key to its owning merchant/workspace.
2. Validate currency, amount, payment method, and idempotency key.
3. Resolve an explicitly selected merchant provider account, if any.
4. Otherwise resolve an enabled platform account only when platform fallback is allowed for that merchant.
5. Require provider capability and environment compatibility.
6. Persist the internal charge reference before the provider call; reuse it for safe retries.
7. Return a pending charge. A create response never marks a charge as paid.
8. Accept state changes only after verified provider notification or authenticated status inquiry.

## Safety gates

- No live provider account is enabled by this rollout.
- No live charge or refund is enabled until provider-specific credentials, adapter tests, webhook verification, idempotency, and sandbox evidence are complete.
- Unsupported payment methods and refund operations fail closed.
- Provider event IDs are unique per provider to make webhook delivery idempotent.
- Raw webhook bodies and provider secrets must not be exposed to merchant-facing responses.

## Rollout order

1. Add encrypted credential storage and account ownership tables.
2. Add merchant settings UI and operator-only platform account configuration.
3. Implement Midtrans sandbox adapter and verify create, retrieve, notification, and supported refunds.
4. Implement Xendit sandbox adapter and verify each selected product/method independently.
5. Add routing policy and persist the provider account on each charge.
6. Add reconciliation and merchant webhook dispatch.
7. Enable production accounts only after explicit operator approval and successful sandbox checks.
