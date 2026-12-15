import { randomBytes, randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { webhookEndpoints } from "@/db/schema";
import { auth } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/api-response";
import { isPublicHttpsTarget } from "@/lib/webhook-url";
import { encryptWebhookSecret, isWebhookEncryptionConfigured } from "@/lib/secrets";

const schema = z.object({ url: z.string().url(), name: z.string().max(64).optional() });

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return apiError("unauthorized", "Masuk untuk melihat webhook endpoint.", 401);
  const rows = await db.select({ id: webhookEndpoints.id, url: webhookEndpoints.url, active: webhookEndpoints.active, createdAt: webhookEndpoints.createdAt }).from(webhookEndpoints).where(eq(webhookEndpoints.userId, session.user.id)).orderBy(desc(webhookEndpoints.createdAt));
  return apiSuccess(rows);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return apiError("unauthorized", "Masuk untuk mendaftarkan webhook endpoint.", 401);
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("invalid_request", "URL webhook tidak valid. Masukkan URL HTTPS yang dapat dijangkau publik.", 400);
  if (!(await isPublicHttpsTarget(parsed.data.url))) return apiError("invalid_webhook_url", "URL webhook harus HTTPS dan mengarah ke host publik. Hindari localhost dan alamat jaringan privat.", 400);
  if (!isWebhookEncryptionConfigured()) return apiError("configuration_error", "Webhook secret encryption belum dikonfigurasi oleh operator.", 503);
  const secret = `whsec_${randomBytes(32).toString("base64url")}`;
  const encryptedSecret = encryptWebhookSecret(secret);
  const [created] = await db.insert(webhookEndpoints).values({ id: `wh_${randomUUID().replaceAll("-", "").slice(0, 24)}`, userId: session.user.id, url: parsed.data.url, secret: encryptedSecret, active: true }).returning({ id: webhookEndpoints.id, url: webhookEndpoints.url, active: webhookEndpoints.active, createdAt: webhookEndpoints.createdAt });
  return apiSuccess({ ...created, secret, warning: "Simpan webhook secret sekarang. Nilai lengkap tidak ditampilkan lagi." }, 201);
}
