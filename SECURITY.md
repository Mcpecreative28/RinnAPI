# Security policy

## Supported versions

Security fixes are applied to the current default branch. There are no production-ready releases yet.

## Reporting a vulnerability

Please do not publish exploitable details in a public issue. Use GitHub's **Report a vulnerability** flow (private vulnerability reporting) for this repository when available. Include:

- affected commit or file path;
- impact and realistic attack scenario;
- reproducible steps or a minimal proof of concept;
- suggested mitigation, if known.

Do not include real payment credentials, customer personal data, card data, or production webhook payloads in reports.

## Current security boundaries

RinnAPI is under active development and is not approved for production payment processing. Payment provider integrations, PCI scope assessment, operational controls, and independent security review are not complete.

- Keep all API/provider credentials in server-side secrets only.
- Never commit .env files or real keys.
- Never send PAN/CVV through RinnAPI.
- Use provider-hosted checkout or tokenization.
- Configure WEBHOOK_SECRET_ENCRYPTION_KEY with 32 random bytes (64 hex characters) and back it up securely. Losing this key makes encrypted webhook secrets unreadable.
- Existing plaintext webhook secrets are encrypted lazily the next time their test delivery is used.
- Rotate API keys and webhook secrets after suspected exposure.
- Treat seed records as development fixtures, not financial records.
