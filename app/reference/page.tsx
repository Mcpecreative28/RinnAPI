import type { Metadata } from "next";
import { EndpointExplorer } from "@/components/endpoint-explorer";

export const metadata: Metadata = { title: "API Reference" };

const endpoints = [
  ["POST", "/api/v1/charges", "Buat charge baru"],
  ["GET", "/api/v1/charges", "Daftar charge"],
  ["GET", "/api/v1/charges/{id}", "Detail charge"],
  ["POST", "/api/v1/refunds", "Buat refund"],
  ["GET", "/api/v1/customers", "Daftar customer"],
  ["POST", "/api/v1/customers", "Buat customer"],
  ["POST", "/api/webhooks/test", "Uji webhook"],
  ["GET", "/api/health", "Health check"],
];

export default function ReferencePage() {
  return <main id="main"><section className="page-hero"><div className="container-shell"><div className="eyebrow">API REFERENCE / REST</div><h1 className="display-2" style={{ maxWidth: 850, marginTop: 24 }}>Kontrak API, tanpa tebakan.</h1><p style={{ marginTop: 20 }}>Lihat method, path, dan contoh pemanggilan endpoint. Explorer mengirim request ke API RinnAPI yang berjalan pada domain ini.</p></div></section><section className="content-section"><div className="container-shell"><div className="reference-layout"><aside><div className="eyebrow">ENDPOINTS</div>{endpoints.map(([method,path,label])=><div className="endpoint-row" key={method+path}><span className={`method method-${method.toLowerCase()}`}>{method}</span><div><strong>{label}</strong><code>{path}</code></div></div>)}</aside><div><div className="eyebrow">LIVE REQUEST EXPLORER</div><h2 className="display-2" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", margin: "18px 0 12px" }}>POST /api/v1/charges</h2><p style={{ color: "var(--color-ink-soft)", fontSize: 13, maxWidth: "60ch" }}>Masukkan API key test milikmu. Jika belum tersedia, endpoint akan mengembalikan error autentikasi.</p><EndpointExplorer/></div></div></div></section></main>;
}
