import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { webhookEndpoints } from "@/db/schema";
import { auth } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/api-response";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return apiError("unauthorized", "Masuk untuk menonaktifkan webhook endpoint.", 401);
  const { id } = await params;
  const [updated] = await db.update(webhookEndpoints).set({ active: false }).where(and(eq(webhookEndpoints.id, id), eq(webhookEndpoints.userId, session.user.id), eq(webhookEndpoints.active, true))).returning({ id: webhookEndpoints.id });
  if (!updated) return apiError("resource_not_found", "Webhook endpoint tidak ditemukan atau sudah nonaktif.", 404);
  return apiSuccess({ id: updated.id, active: false });
}
