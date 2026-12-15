import type { Metadata } from "next";
import { EndpointExplorer } from "@/components/endpoint-explorer";
import { openApiEndpoints } from "@/lib/openapi";

export const metadata: Metadata = { title: "API Reference" };



export default function ReferencePage() {
  return <main id="main"><section className="page-hero"><div className="container-shell"><div className="eyebrow">API REFERENCE / REST</div><h1 className="display-2" style={{ maxWidth: 850, marginTop: 24 }}>Kontrak API, tanpa tebakan.</h1><p style={{ marginTop: 20 }}>Lihat method, path, dan contoh pemanggilan endpoint. Explorer mengirim request ke API RinnAPI yang berjalan pada domain ini.</p></div></section><section className="content-section"><div className="container-shell"><div className="reference-layout"><aside><div className="eyebrow">ENDPOINTS</div>{openApiEndpoints.map((endpoint)=><div className="endpoint-row" key={endpoint.id}><span className={`method method-${endpoint.method.toLowerCase()}`}>{endpoint.method}</span><div><strong>{endpoint.title}</strong><code>{endpoint.path}</code><small>{endpoint.description}</small></div></div>)}</aside><div><div className="eyebrow">LIVE REQUEST EXPLORER</div><h2 className="display-2" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", margin: "18px 0 12px" }}>POST /api/v1/charges</h2><p style={{ color: "var(--color-ink-soft)", fontSize: 13, maxWidth: "60ch" }}>Masukkan API key test milikmu. Jika belum tersedia, endpoint akan mengembalikan error autentikasi.</p><EndpointExplorer/></div></div></div></section></main>;
}
