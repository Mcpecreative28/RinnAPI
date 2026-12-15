import { createHmac, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { db } from "@/db";
import { webhookDeliveries, webhookEndpoints } from "@/db/schema";
import { apiError, apiSuccess } from "@/lib/api-response";
import { authenticateApiKey } from "@/lib/api-auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { z } from "zod";

const schema = z.object({ endpoint_id: z.string(), event_type: z.string().min(3).max(100).default("test.ping") });

async function isPublicHttpsTarget(rawUrl: string) {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443")) return false;
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || isIP(host)) return false;
    const addresses = await lookup(host, { all: true, verbatim: true });
    if (!addresses.length) return false;
    return addresses.every(({ address, family }) => {
      if (family === 4) {
        const octets = address.split(".").map(Number);
        const [a, b] = octets;
        return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127));
      }
      const normalized = address.toLowerCase();
      return normalized !== "::1" && !normalized.startsWith("fc") && !normalized.startsWith("fd") && !normalized.startsWith("fe8") && !normalized.startsWith("fe9") && !normalized.startsWith("fea") && !normalized.startsWith("feb");
    });
  } catch { return false; }
}

export async function POST(request: Request) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("invalid_request", "Body tidak valid. Sertakan endpoint_id dan event_type.", 400);
  const [endpoint] = await db.select().from(webhookEndpoints).where(eq(webhookEndpoints.id, parsed.data.endpoint_id)).limit(1);
  if (!endpoint || endpoint.userId !== auth.userId || !endpoint.active) return apiError("endpoint_not_found", "Webhook endpoint tidak ditemukan atau tidak aktif.", 404);
  if (!(await isPublicHttpsTarget(endpoint.url))) return apiError("invalid_webhook_url", "URL webhook harus HTTPS dan mengarah ke host publik. Perbarui URL endpoint.", 400);\n  const payload = JSON.stringify({ id: `evt_${randomUUID()}`, type: parsed.data.event_type, created_at: new Date().toISOString(), data: { object: "test" } });
  const signature = createHmac("sha256", endpoint.secret).update(payload).digest("hex");
  try {
    const response = await fetch(endpoint.url, { method: "POST", headers: { "Content-Type": "application/json", "X-RinnAPI-Signature": signature }, body: payload, signal: AbortSignal.timeout(8000), redirect: "manual" });
    await db.insert(webhookDeliveries).values({ id: `whd_${randomUUID().replaceAll("-", "").slice(0, 24)}`, endpointId: endpoint.id, eventType: parsed.data.event_type, payload: JSON.parse(payload), statusCode: response.status, attempts: 1, nextRetryAt: response.ok ? null : new Date(Date.now() + 60_000) });
    return apiSuccess({ delivered: response.ok, status_code: response.status, signature }, 200, { "X-RateLimit-Remaining": String(limit.remaining) });
  } catch {
    await db.insert(webhookDeliveries).values({ id: `whd_${randomUUID().replaceAll("-", "").slice(0, 24)}`, endpointId: endpoint.id, eventType: parsed.data.event_type, payload: JSON.parse(payload), statusCode: null, attempts: 1, nextRetryAt: new Date(Date.now() + 60_000) });
    return apiSuccess({ delivered: false, status_code: null, message: "Endpoint tidak merespons. Periksa URL dan coba kembali." }, 200, { "X-RateLimit-Remaining": String(limit.remaining) });
  }
}
