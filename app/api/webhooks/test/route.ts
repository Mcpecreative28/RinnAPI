import { createHmac, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { isPublicHttpsTarget } from "@/lib/webhook-url";
import { db } from "@/db";
import { webhookDeliveries, webhookEndpoints } from "@/db/schema";
import { apiError, apiSuccess } from "@/lib/api-response";
import { authenticateApiKey } from "@/lib/api-auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { z } from "zod";
import { decryptWebhookSecret, encryptWebhookSecret, isWebhookEncryptionConfigured } from "@/lib/secrets";

const schema = z.object({ endpoint_id: z.string(), event_type: z.string().min(3).max(100).default("test.ping") });


export async function POST(request: Request) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("invalid_request", "Body tidak valid. Sertakan endpoint_id dan event_type.", 400);
  if (!isWebhookEncryptionConfigured()) return apiError("configuration_error", "Webhook secret encryption belum dikonfigurasi oleh operator.", 503);
  const [endpoint] = await db.select().from(webhookEndpoints).where(eq(webhookEndpoints.id, parsed.data.endpoint_id)).limit(1);
  if (!endpoint || endpoint.userId !== auth.userId || !endpoint.active) return apiError("endpoint_not_found", "Webhook endpoint tidak ditemukan atau tidak aktif.", 404);
  if (!(await isPublicHttpsTarget(endpoint.url))) return apiError("invalid_webhook_url", "URL webhook harus HTTPS dan mengarah ke host publik. Perbarui URL endpoint.", 400);
  const payload = JSON.stringify({ id: `evt_${randomUUID()}`, type: parsed.data.event_type, created_at: new Date().toISOString(), data: { object: "test" } });
  let signingSecret: string;
  try { signingSecret = decryptWebhookSecret(endpoint.secret); }
  catch { return apiError("webhook_secret_unavailable", "Webhook secret tidak dapat dibaca. Periksa konfigurasi enkripsi server.", 503); }
  if (!endpoint.secret.startsWith("v1.")) {
    await db.update(webhookEndpoints).set({ secret: encryptWebhookSecret(signingSecret) }).where(eq(webhookEndpoints.id, endpoint.id));
  }
  const signature = createHmac("sha256", signingSecret).update(payload).digest("hex");
  try {
    const response = await fetch(endpoint.url, { method: "POST", headers: { "Content-Type": "application/json", "X-RinnAPI-Signature": signature }, body: payload, signal: AbortSignal.timeout(8000), redirect: "manual" });
    await db.insert(webhookDeliveries).values({ id: `whd_${randomUUID().replaceAll("-", "").slice(0, 24)}`, endpointId: endpoint.id, eventType: parsed.data.event_type, payload: JSON.parse(payload), statusCode: response.status, attempts: 1, nextRetryAt: response.ok ? null : new Date(Date.now() + 60_000) });
    return apiSuccess({ delivered: response.ok, status_code: response.status, signature }, 200, { "X-RateLimit-Remaining": String(limit.remaining) });
  } catch {
    await db.insert(webhookDeliveries).values({ id: `whd_${randomUUID().replaceAll("-", "").slice(0, 24)}`, endpointId: endpoint.id, eventType: parsed.data.event_type, payload: JSON.parse(payload), statusCode: null, attempts: 1, nextRetryAt: new Date(Date.now() + 60_000) });
    return apiSuccess({ delivered: false, status_code: null, message: "Endpoint tidak merespons. Periksa URL dan coba kembali." }, 200, { "X-RateLimit-Remaining": String(limit.remaining) });
  }
}
