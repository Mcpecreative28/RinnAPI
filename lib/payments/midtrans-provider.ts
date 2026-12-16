import { createHash } from "node:crypto";
import { mapMidtransStatus, verifyMidtransSignature, type MidtransNotification } from "./midtrans";
import type {
  CreateProviderPayment,
  NormalizedProviderEvent,
  PaymentProvider,
  ProviderPayment,
  ProviderWebhook,
} from "./types";

type MidtransConfig = {
  serverKey: string;
  signatureKey: string;
  production?: boolean;
  fetcher?: typeof fetch;
};

type MidtransResponse = {
  order_id?: unknown;
  transaction_id?: unknown;
  transaction_status?: unknown;
  fraud_status?: unknown;
  status_code?: unknown;
  gross_amount?: unknown;
  signature_key?: unknown;
  transaction_time?: unknown;
  expiry_time?: unknown;
  redirect_url?: unknown;
  actions?: Array<{ name?: unknown; url?: unknown }>;
  va_numbers?: Array<{ va_number?: unknown }>;
  permata_va_number?: unknown;
  payment_code?: unknown;
  qr_string?: unknown;
};

export class MidtransApiError extends Error {
  readonly provider = "midtrans";
  constructor(readonly status: number, readonly providerCode: string) {
    super("Midtrans request failed. Check the provider dashboard and credentials.");
    this.name = "MidtransApiError";
  }
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function normalizeResponse(data: MidtransResponse): ProviderPayment {
  const rawStatus = stringValue(data.transaction_status) ?? "unknown";
  const status = mapMidtransStatus(rawStatus, data.fraud_status);
  if (!status) throw new Error("Midtrans returned an unsupported transaction status.");
  const actions = Array.isArray(data.actions) ? data.actions : [];
  const actionUrl = (name: string) => actions.find((action) => action.name === name)?.url;
  const va = data.va_numbers?.find((item) => stringValue(item.va_number))?.va_number;
  const providerReference = stringValue(data.transaction_id) ?? stringValue(data.order_id);
  if (!providerReference) throw new Error("Midtrans response is missing a transaction reference.");
  const expiry = stringValue(data.expiry_time);
  return {
    providerReference,
    status,
    rawStatus,
    ...(stringValue(data.redirect_url) ? { redirectUrl: stringValue(data.redirect_url) } : {}),
    ...(stringValue(data.qr_string) ? { qrString: stringValue(data.qr_string) } : {}),
    ...(stringValue(actionUrl("generate-qr-code")) ? { qrUrl: stringValue(actionUrl("generate-qr-code")) } : {}),
    ...(stringValue(va) ?? stringValue(data.permata_va_number) ?? stringValue(data.payment_code)
      ? { virtualAccountNumber: stringValue(va) ?? stringValue(data.permata_va_number) ?? stringValue(data.payment_code) }
      : {}),
    ...(expiry && Number.isFinite(Date.parse(expiry)) ? { expiresAt: new Date(expiry) } : {}),
  };
}

export function createMidtransProvider(config: MidtransConfig): PaymentProvider {
  if (!config.serverKey || !config.signatureKey) throw new Error("Midtrans server and signature keys are required.");
  const baseUrl = config.production ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com";
  const fetcher = config.fetcher ?? fetch;
  const authorization = `Basic ${Buffer.from(`${config.serverKey}:`).toString("base64")}`;

  async function request(path: string, init?: RequestInit): Promise<MidtransResponse> {
    const response = await fetcher(`${baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: authorization,
        ...init?.headers,
      },
      signal: init?.signal ?? AbortSignal.timeout(12_000),
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const providerCode = payload && typeof payload === "object" && "status_code" in payload
        ? String((payload as { status_code: unknown }).status_code)
        : `http_${response.status}`;
      throw new MidtransApiError(response.status, providerCode);
    }
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("Midtrans returned an invalid response.");
    }
    return payload as MidtransResponse;
  }

  return {
    id: "midtrans",
    displayName: "Midtrans",
    capabilities: {
      methods: ["qris", "ewallet", "card"],
      createPayment: true,
      retrievePayment: true,
      refund: false,
      verifyWebhook: true,
    },
    async createPayment(input: CreateProviderPayment) {
      if (!Number.isSafeInteger(input.amount) || input.amount <= 0) throw new Error("Payment amount must be a positive integer in IDR.");
      const paymentType = input.method === "qris" ? "qris" : input.method === "ewallet" ? "gopay" : input.method === "card" ? "credit_card" : null;
      if (!paymentType) throw new Error("Midtrans virtual account payments require a bank selection and are not enabled in this adapter.");
      const body: Record<string, unknown> = {
        payment_type: paymentType,
        transaction_details: { order_id: input.reference, gross_amount: input.amount },
      };
      if (input.customer) {
        body.customer_details = {
          ...(input.customer.name ? { first_name: input.customer.name } : {}),
          ...(input.customer.email ? { email: input.customer.email } : {}),
          ...(input.customer.phone ? { phone: input.customer.phone } : {}),
        };
      }
      if (paymentType === "credit_card") body.credit_card = { secure: true };
      if (paymentType === "gopay") body.gopay = { enable_callback: true, callback_url: input.notificationUrl };
      if (input.metadata) body.custom_field1 = JSON.stringify(input.metadata).slice(0, 255);
      const result = await request("/v2/charge", { method: "POST", body: JSON.stringify(body) });
      return normalizeResponse(result);
    },
    async retrievePayment(providerReference: string) {
      if (!providerReference || providerReference.length > 255) throw new Error("Invalid Midtrans reference.");
      const result = await request(`/v2/${encodeURIComponent(providerReference)}/status`, { method: "GET" });
      return normalizeResponse(result);
    },
    async verifyWebhook(input: ProviderWebhook) {
      let notification: MidtransNotification;
      try {
        notification = JSON.parse(new TextDecoder().decode(input.rawBody)) as MidtransNotification;
      } catch {
        return false;
      }
      return verifyMidtransSignature(notification, config.signatureKey);
    },
    async parseWebhook(input: ProviderWebhook): Promise<NormalizedProviderEvent | null> {
      let notification: MidtransNotification & { transaction_id?: unknown; transaction_time?: unknown };
      try {
        notification = JSON.parse(new TextDecoder().decode(input.rawBody)) as typeof notification;
      } catch {
        return null;
      }
      const paymentReference = stringValue(notification.order_id);
      const rawStatus = stringValue(notification.transaction_status);
      const status = mapMidtransStatus(rawStatus, notification.fraud_status);
      if (!paymentReference || !rawStatus || !status) return null;
      const transactionId = stringValue(notification.transaction_id) ?? paymentReference;
      const eventId = createHash("sha256").update(input.rawBody).digest("hex");
      const occurredAt = stringValue(notification.transaction_time);
      return {
        eventId,
        eventType: `payment.${status}`,
        paymentReference,
        status,
        rawStatus,
        ...(occurredAt && Number.isFinite(Date.parse(occurredAt)) ? { occurredAt: new Date(occurredAt) } : {}),
      };
    },
  };
}
