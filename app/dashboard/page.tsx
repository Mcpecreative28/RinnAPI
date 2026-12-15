import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { apiKeys, charges, webhookDeliveries, webhookEndpoints } from "@/db/schema";
import { auth } from "@/lib/auth";
import { DashboardWorkspace } from "@/components/dashboard-workspace";
import { WebhookManager } from "@/components/webhook-manager";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/signin");
  const [keys, recentCharges, recentDeliveries, endpoints] = await Promise.all([
    db.select({ id: apiKeys.id, name: apiKeys.name, prefix: apiKeys.prefix, lastUsedAt: apiKeys.lastUsedAt, revokedAt: apiKeys.revokedAt, createdAt: apiKeys.createdAt }).from(apiKeys).where(eq(apiKeys.userId, session.user.id)).orderBy(desc(apiKeys.createdAt)),
    db.select({ id: charges.id, amount: charges.amount, currency: charges.currency, method: charges.method, status: charges.status, createdAt: charges.createdAt }).from(charges).where(eq(charges.userId, session.user.id)).orderBy(desc(charges.createdAt)).limit(10),
    db.select({ id: webhookDeliveries.id, eventType: webhookDeliveries.eventType, statusCode: webhookDeliveries.statusCode, attempts: webhookDeliveries.attempts, createdAt: webhookDeliveries.createdAt }).from(webhookDeliveries).innerJoin(webhookEndpoints, eq(webhookDeliveries.endpointId, webhookEndpoints.id)).where(eq(webhookEndpoints.userId, session.user.id)).orderBy(desc(webhookDeliveries.createdAt)).limit(10),
    db.select({ id: webhookEndpoints.id, url: webhookEndpoints.url, active: webhookEndpoints.active, createdAt: webhookEndpoints.createdAt }).from(webhookEndpoints).where(eq(webhookEndpoints.userId, session.user.id)).orderBy(desc(webhookEndpoints.createdAt)),
  ]);
  return <main id="main"><section className="page-hero"><div className="container-shell"><div className="eyebrow">WORKSPACE / DASHBOARD</div><h1 className="display-2" style={{ marginTop: 24 }}>Halo, {session.user.name}.</h1><p style={{ marginTop: 20 }}>Kelola kredensial dan periksa aktivitas transaksi dari workspace ini.</p></div></section><section className="content-section"><div className="container-shell"><DashboardWorkspace initialKeys={keys} recentCharges={recentCharges} recentDeliveries={recentDeliveries}/><WebhookManager initialEndpoints={endpoints}/></div></section></main>;
}
