"use client";

import { useState } from "react";
import { Copy, Plus, Trash2, Check } from "lucide-react";

type Endpoint = { id: string; url: string; active: boolean; createdAt: Date | string };

export function WebhookManager({ initialEndpoints }: { initialEndpoints: Endpoint[] }) {
  const [endpoints, setEndpoints] = useState(initialEndpoints);
  const [url, setUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function addEndpoint(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/webhook-endpoints", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message ?? "Endpoint tidak dapat didaftarkan.");
      setEndpoints(current => [body.data, ...current]);
      setSecret(body.data.secret);
      setUrl("");
      setNotice("Webhook endpoint ditambahkan. Simpan secret sekarang.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Terjadi kesalahan."); }
    finally { setBusy(false); }
  }

  async function deactivate(id: string) {
    const response = await fetch(`/api/webhook-endpoints/${id}`, { method: "DELETE" });
    if (response.ok) setEndpoints(current => current.map(endpoint => endpoint.id === id ? { ...endpoint, active: false } : endpoint));
    else setNotice("Endpoint tidak dapat dinonaktifkan.");
  }

  async function copy() {
    await navigator.clipboard.writeText(secret);
    setCopied(true); window.setTimeout(() => setCopied(false), 1400);
  }

  return <section className="dashboard-section webhook-manager">
    <div className="dashboard-section-head"><div><div className="eyebrow">EVENTS / CONFIGURATION</div><h2>Webhook endpoints</h2></div></div>
    <form className="webhook-add" onSubmit={addEndpoint}><input type="url" required value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://your-domain.com/webhooks/rinnapi"/><button className="button button-dark" disabled={busy}><Plus size={14}/>{busy ? "Menyimpan..." : "Tambah endpoint"}</button></form>
    <p className="webhook-help">URL wajib HTTPS dan harus mengarah ke host publik.</p>
    {notice && <p className="dashboard-notice" role="status">{notice}</p>}
    {secret && <div className="secret-reveal"><code>{secret}</code><button onClick={copy} type="button" aria-label="Salin webhook secret">{copied ? <Check size={15}/> : <Copy size={15}/>}</button></div>}
    {endpoints.length === 0 ? <p className="dashboard-empty">Belum ada webhook endpoint.</p> : endpoints.map(endpoint=><div className="key-row" key={endpoint.id}><div><strong>{endpoint.url}</strong><small>{endpoint.active ? "Aktif" : "Nonaktif"} · {endpoint.id}</small></div>{endpoint.active && <button className="icon-action" onClick={()=>deactivate(endpoint.id)} aria-label="Nonaktifkan endpoint"><Trash2 size={15}/></button>}</div>)}
  </section>;
}
