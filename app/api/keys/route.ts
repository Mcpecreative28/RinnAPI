import { createHash, randomBytes, randomUUID } from "node:crypto";
import { desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { apiKeys } from "@/db/schema";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api-response";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return apiError("unauthorized", "Sesi tidak ditemukan. Masuk kembali untuk mengakses API key.", 401);
  const rows = await db.select({ id: apiKeys.id, name: apiKeys.name, prefix: apiKeys.prefix, lastUsedAt: apiKeys.lastUsedAt, revokedAt: apiKeys.revokedAt, createdAt: apiKeys.createdAt }).from(apiKeys).where(eq(apiKeys.userId, session.user.id)).orderBy(desc(apiKeys.createdAt));
  return apiSuccess(rows);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return apiError("unauthorized", "Sesi tidak ditemukan. Masuk kembali untuk membuat API key.", 401);
  const body = await request.json().catch(() => ({}));
  const parsed = z.object({ name: z.string().trim().min(1).max(64).optional() }).safeParse(body);
  if (!parsed.success) return apiError("invalid_request", "Nama API key harus berisi 1–64 karakter.", 400);
  const name = parsed.data.name ?? "Development key";
  const secret = `sk_test_${randomBytes(32).toString("base64url")}`;
  const prefix = secret.slice(0, 15);
  const hashedKey = createHash("sha256").update(secret).digest("hex");
  const [created] = await db.insert(apiKeys).values({ id: `key_${randomUUID().replaceAll("-", "").slice(0, 24)}`, userId: session.user.id, name: name || "Development key", prefix, hashedKey }).returning({ id: apiKeys.id, name: apiKeys.name, prefix: apiKeys.prefix, createdAt: apiKeys.createdAt });
  return apiSuccess({ ...created, secret, warning: "Salin secret sekarang. Nilai lengkap tidak akan ditampilkan lagi." }, 201);
}
