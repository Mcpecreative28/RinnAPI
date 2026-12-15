import { randomUUID } from "node:crypto";
import { and, eq, sum } from "drizzle-orm";
import { db } from "@/db";
import { charges, refunds } from "@/db/schema";
import { apiError, apiSuccess } from "@/lib/api-response";
import { authenticateApiKey } from "@/lib/api-auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { z } from "zod";

const refundSchema = z.object({ charge_id: z.string().startsWith("ch_"), amount: z.number().int().positive().optional(), reason: z.string().max(240).optional() });

export async function POST(request: Request) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  return apiError("provider_not_configured", "Refund dinonaktifkan sampai integrasi provider dan verifikasi refund aktif. Tidak ada refund yang dibuat.", 503);
  const body = await request.json().catch(() => null);
  const parsed = refundSchema.safeParse(body);
  if (!parsed.success) return apiError("invalid_request", "Body refund tidak valid. Periksa charge_id, amount, dan reason.", 400);
  const [charge] = await db.select().from(charges).where(and(eq(charges.id, parsed.data.charge_id), eq(charges.userId, auth.userId))).limit(1);
  if (!charge) return apiError("resource_not_found", "Charge tidak ditemukan untuk akun ini.", 404);
  if (charge.status !== "succeeded") return apiError("invalid_charge_state", "Charge belum berhasil atau tidak dapat direfund.", 409);
  const amount = parsed.data.amount ?? charge.amount;
  const [priorRefunds] = await db.select({ total: sum(refunds.amount) }).from(refunds).where(eq(refunds.chargeId, charge.id));
  const refundedBefore = Number(priorRefunds.total ?? 0);
  if (amount + refundedBefore > charge.amount) return apiError("invalid_request", "Total refund melebihi nilai charge. Periksa refund sebelumnya.", 400);
  const [refund] = await db.insert(refunds).values({ id: `rf_${randomUUID().replaceAll("-", "").slice(0, 24)}`, chargeId: charge.id, amount, reason: parsed.data.reason }).returning();
  if (amount + refundedBefore === charge.amount) await db.update(charges).set({ status: "refunded" }).where(eq(charges.id, charge.id));
  return apiSuccess(refund, 201, { "X-RateLimit-Remaining": String(limit.remaining) });
}
