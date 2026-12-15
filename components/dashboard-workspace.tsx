"use client";

import { useState } from "react";
import { Copy, KeyRound, Plus, Trash2, Check } from "lucide-react";

type ApiKey = { id: string; name: string; prefix: string; lastUsedAt: Date | string | null; revokedAt: Date | string | null; createdAt: Date | string };
type Charge = { id: string; amount: number; currency: string; method: string; status: string; createdAt: Date | string };
type Delivery = { id: string; eventType: string; statusCode: number | null; attempts: number; createdAt: Date | string };

export function DashboardWorkspace({ initialKeys, recentCharges, recentDeliveries }: { initialKeys: ApiKey[]; recentCharges: Charge[]; recentDeliveries: Delivery[] }) {
  const [keys, setKeys] = useState(initialKeys);
  const [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  async function createKey() {
    setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Development key" }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message ?? "API key tidak dapat dibuat.");
      setSecret(body.data.secret);
      setKeys(current => [body.data, ...current]);
      setNotice("API key dibuat. Salin secret sekarang; nilai lengkap tidak akan ditampilkan lagi.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Terjadi kesalahan."); }
    finally { setBusy(false); }
  }

  async function revokeKey(id: string) {
    const response = await fetch(`/api/keys/${id}`, { method: "DELETE" });
    if (response.ok) setKeys(current => current.map(key => key.id === id ? { ...key, revokedAt: new Date().toISOString() } : key));
    else setNotice("API key tidak dapat dicabut. Muat ulang halaman dan coba kembali.");
  }

  async function copySecret() {
    await navigator.clipboard.writeText(secret);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return <div className="dashboard-workspace">
    <section className="dashboard-section"><div className="dashboard-section-head"><div><div className="eyebrow">CREDENTIALS / API KEYS</div><h2>API keys</h2></div><button className="button button-dark" onClick={createKey} disabled={busy}><Plus size={15}/>{busy ? "Membuat..." : "Buat API key"}</button></div>
      {notice && <p className="dashboard-notice" role="status">{notice}</p>}
      {secret && <div className="secret-reveal"><KeyRound size={17}/><code>{secret}</code><button onClick={copySecret} aria-label="Salin API key">{copied ? <Check size={15}/> : <Copy size={15}/>}</button></div>}
      {keys.length === 0 ? <p className="dashboard-empty">Belum ada API key. Buat key test untuk memulai integrasi.</p> : keys.map(key => <div className="key-row" key={key.id}><div><strong>{key.name}</strong><code>{key.prefix}••••••••</code><small>{key.revokedAt ? "Dicabut" : "Aktif"} · Dibuat {new Date(key.createdAt).toLocaleDateString("id-ID")}</small></div>{!key.revokedAt && <button className="icon-action" onClick={()=>revokeKey(key.id)} aria-label="Cabut API key"><Trash2 size={16}/></button>}</div>)}
    </section>
    <section className="dashboard-section"><div className="dashboard-section-head"><div><div className="eyebrow">TRANSACTIONS / RECENT</div><h2>Charge terbaru</h2></div></div>
      {recentCharges.length === 0 ? <p className="dashboard-empty">Belum ada charge. Setelah API aktif, transaksi akan muncul di sini.</p> : recentCharges.map(charge => <div className="charge-row" key={charge.id}><div><strong>{charge.id}</strong><small>{charge.method.toUpperCase()} · {new Date(charge.createdAt).toLocaleString("id-ID")}</small></div><div><strong>Rp {charge.amount.toLocaleString("id-ID")}</strong><small data-status={charge.status}>{charge.status}</small></div></div>)}
    </section>
    <section className="dashboard-section"><div className="dashboard-section-head"><div><div className="eyebrow">EVENTS / DELIVERY LOG</div><h2>Webhook terbaru</h2></div></div>
      {recentDeliveries.length === 0 ? <p className="dashboard-empty">Belum ada pengiriman webhook yang tercatat.</p> : recentDeliveries.map(delivery => <div className="charge-row" key={delivery.id}><div><strong>{delivery.eventType}</strong><small>{delivery.id} · {new Date(delivery.createdAt).toLocaleString("id-ID")}</small></div><div><strong>{delivery.statusCode ?? "Failed"}</strong><small>{delivery.attempts} attempt{delivery.attempts === 1 ? "" : "s"}</small></div></div>)}
    </section>
  </div>;
}
