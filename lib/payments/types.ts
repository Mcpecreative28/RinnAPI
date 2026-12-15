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

export type ProviderCapability = {
  methods: readonly PaymentMethod[];
  createPayment: boolean;
  retrievePayment: boolean;
  refund: boolean;
  verifyWebhook: boolean;
};

export type CreateProviderPayment = {
  reference: string;
  amount: number;
  currency: "IDR";
  method: PaymentMethod;
  customer?: { name?: string; email?: string; phone?: string };
  metadata?: Record<string, unknown>;
  notificationUrl: string;
};

export type ProviderPayment = {
  providerReference: string;
  status: NormalizedPaymentStatus;
  redirectUrl?: string;
  qrString?: string;
  qrUrl?: string;
  virtualAccountNumber?: string;
  expiresAt?: Date;
  rawStatus: string;
};

export type ProviderRefund = {
  providerReference: string;
  refundReference: string;
  amount: number;
  reason?: string;
};

export type ProviderRefundResult = {
  providerRefundReference: string;
  status: "pending" | "succeeded" | "failed";
  rawStatus: string;
};

export type ProviderWebhook = {
  rawBody: Uint8Array;
  headers: Headers;
};

export type NormalizedProviderEvent = {
  eventId: string;
  eventType: string;
  paymentReference: string;
  status: NormalizedPaymentStatus;
  occurredAt?: Date;
  rawStatus: string;
};

export interface PaymentProvider {
  readonly id: string;
  readonly displayName: string;
  readonly capabilities: ProviderCapability;
  createPayment(input: CreateProviderPayment): Promise<ProviderPayment>;
  retrievePayment(providerReference: string): Promise<ProviderPayment>;
  refundPayment?(input: ProviderRefund): Promise<ProviderRefundResult>;
  verifyWebhook(input: ProviderWebhook): Promise<boolean>;
  parseWebhook(input: ProviderWebhook): Promise<NormalizedProviderEvent | null>;
}
