import { randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { providerAccounts } from "@/db/schema";
import { auth } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/api-response";
import { encryptProviderCredentials, isProviderCredentialEncryptionConfigured } from "@/lib/provider-credentials";

export const runtime = "nodejs";

const credentialsSchema = z.discriminatedUnion("provider", [
  z.object({
    provider: z.literal("midtrans"),
    label: z.string().trim().min(1).max(64),
    mode: z.enum(["test", "live"]).default("test"),
    credentials: z.object({
      serverKey: z.string().trim().min(8).max(512),
      clientKey: z.string().trim().min(8).max(512),
      signatureKey: z.string().trim().min(8).max(512),
    }).strict(),
    confirmLive: z.boolean().optional(),
  }).strict(),
  z.object({
    provider: z.literal("xendit"),
    label: z.string().trim().min(1).max(64),
    mode: z.enum(["test", "live"]).default("test"),
    credentials: z.object({
      secretKey: z.string().trim().min(8).max(512),
      webhookToken: z.string().trim().min(8).max(512),
    }).strict(),
    confirmLive: z.boolean().optional(),
  }).strict(),
]);

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return apiError("unauthorized", "Masuk untuk melihat koneksi payment provider.", 401);
  const rows = await db.select({
    id: providerAccounts.id,
    provider: providerAccounts.provider,
    label: providerAccounts.label,
    mode: providerAccounts.mode,
    active: providerAccounts.active,
    createdAt: providerAccounts.createdAt,
    updatedAt: providerAccounts.updatedAt,
  }).from(providerAccounts).where(eq(providerAccounts.userId, session.user.id)).orderBy(desc(providerAccounts.createdAt));
  return apiSuccess(rows);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return apiError("unauthorized", "Masuk untuk menambahkan payment provider.", 401);
  if (!isProviderCredentialEncryptionConfigured()) {
    return apiError("provider_encryption_not_configured", "Penyimpanan kredensial provider belum tersedia. Hubungi administrator RinnAPI.", 503);
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = credentialsSchema.safeParse(body);
  if (!parsed.success) return apiError("invalid_request", "Data provider tidak valid. Periksa field kredensial dan mode yang dipilih.", 400);
  if (parsed.data.mode === "live" && parsed.data.confirmLive !== true) {
    return apiError("live_mode_confirmation_required", "Mode live memerlukan confirmLive: true setelah kredensial produksi diverifikasi.", 400);
  }
  const encrypted = encryptProviderCredentials(parsed.data.credentials);
  const [created] = await db.insert(providerAccounts).values({
    id: `pva_${randomUUID().replaceAll("-", "").slice(0, 24)}`,
    userId: session.user.id,
    provider: parsed.data.provider,
    label: parsed.data.label,
    mode: parsed.data.mode,
    credentialsCiphertext: encrypted,
    active: true,
  }).returning({
    id: providerAccounts.id,
    provider: providerAccounts.provider,
    label: providerAccounts.label,
    mode: providerAccounts.mode,
    active: providerAccounts.active,
    createdAt: providerAccounts.createdAt,
  });
  return apiSuccess({ ...created, credentialsStored: true, credentialsReturned: false }, 201);
}

export async function DELETE(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return apiError("unauthorized", "Masuk untuk menonaktifkan koneksi provider.", 401);
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !/^pva_[a-f0-9]{24}$/.test(id)) return apiError("invalid_request", "ID koneksi provider tidak valid.", 400);
  const [updated] = await db.update(providerAccounts).set({ active: false, updatedAt: new Date() })
    .where(and(eq(providerAccounts.id, id), eq(providerAccounts.userId, session.user.id)))
    .returning({ id: providerAccounts.id, active: providerAccounts.active });
  if (!updated) return apiError("not_found", "Koneksi provider tidak ditemukan.", 404);
  return apiSuccess({ ...updated, message: "Koneksi dinonaktifkan. Kredensial terenkripsi tetap tersimpan untuk audit dan dapat dihapus melalui pengaturan akun." });
}
