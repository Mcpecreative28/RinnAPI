import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { incidents, statusChecks, statusComponents } from "@/db/schema";

export const metadata: Metadata = { title: "System status" };
export const dynamic = "force-dynamic";

export default async function StatusPage() {
  let components: { key: string; name: string; description: string; uptime: number; state: string; checks: string[] }[] = [];
  let incidentRows: { title: string; summary: string; startedAt: Date; resolvedAt: Date | null }[] = [];
  let available = true;
  try {
    const rows = await db.select().from(statusComponents);
    const allChecks = await db.select().from(statusChecks).orderBy(desc(statusChecks.day));
    components = rows.map((component) => {
      const checks = allChecks.filter((check) => check.componentKey === component.key);
      const uptime = checks.length ? checks.reduce((sum, check) => sum + Number(check.uptime), 0) / checks.length : 0;
      const state = checks[0]?.state ?? "unknown";
      return { ...component, uptime, state, checks: checks.slice(0, 90).reverse().map((check) => check.state) };
    });
    incidentRows = await db.select({ title: incidents.title, summary: incidents.summary, startedAt: incidents.startedAt, resolvedAt: incidents.resolvedAt }).from(incidents).orderBy(desc(incidents.startedAt)).limit(10);
  } catch { available = false; }
  return <main id="main"><section className="page-hero"><div className="container-shell"><div className="eyebrow">OPERATIONS / STATUS</div><h1 className="display-2" style={{ marginTop: 24 }}>Kondisi layanan.</h1><p style={{ marginTop: 20 }}>Riwayat 90 hari dihitung dari pemeriksaan yang tersimpan di database. Data seed diberi label simulasi.</p></div></section><section className="content-section"><div className="container-shell"><div className="status-overview"><span className="eyebrow">{available ? "DATABASE CONNECTED" : "DATA UNAVAILABLE"}</span><strong>{available ? "Monitoring records loaded" : "Monitoring belum tersedia"}</strong><p>{available ? "Status ditampilkan dari tabel status_checks." : "Periksa DATABASE_URL dan jalankan migrasi serta seed development."}</p></div>{components.map((component) => <article className="status-component" key={component.key}><div><h2>{component.name}</h2><p>{component.description}</p></div><div className="status-bars" aria-label={`${component.checks.length} pemeriksaan`}>{component.checks.map((state, index) => <span key={index} data-state={state} title={state}/>)}</div><div className="status-value">{component.uptime.toFixed(2)}%</div></article>)}<h2 className="display-2" style={{ fontSize: "2.4rem", marginTop: 75 }}>Riwayat insiden</h2>{incidentRows.map((incident) => <article className="incident-row" key={incident.title}><strong>{incident.title}</strong><p>{incident.summary}</p><small>{incident.startedAt.toLocaleDateString("id-ID")} · {incident.resolvedAt ? "Selesai" : "Belum selesai"}</small></article>)}</div></section></main>;
}
