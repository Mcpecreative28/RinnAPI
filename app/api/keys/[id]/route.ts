import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { apiKeys } from "@/db/schema";
import { auth } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/api-response";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return apiError("unauthorized", "Sesi tidak ditemukan. Masuk kembali untuk mencabut API key.", 401);
  const { id } = await params;
  const [updated] = await db.update(apiKeys).set({ revokedAt: new Date() }).where(and(eq(apiKeys.id, id), eq(apiKeys.userId, session.user.id), isNull(apiKeys.revokedAt))).returning({ id: apiKeys.id });
  if (!updated) return apiError("resource_not_found", "API key tidak ditemukan atau sudah dicabut.", 404);
  return apiSuccess({ id: updated.id, revoked: true });
}
