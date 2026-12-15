"use client";

import { useState } from "react";
import { Play, Copy, Check } from "lucide-react";

export function EndpointExplorer() {
  const [apiKey, setApiKey] = useState("");
  const [amount, setAmount] = useState("125000");
  const [method, setMethod] = useState("qris");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function runRequest() {
    setBusy(true);
    setResult("");
    try {
      const response = await fetch("/api/v1/charges", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}`, "Idempotency-Key": `explorer_${crypto.randomUUID()}` },
        body: JSON.stringify({ amount: Number(amount), currency: "IDR", method }),
      });
      const body = await response.json();
      setResult(JSON.stringify({ status: response.status, ...body }, null, 2));
    } catch {
      setResult(JSON.stringify({ error: "Request tidak dapat dijalankan. Periksa koneksi dan coba lagi." }, null, 2));
    } finally {
      setBusy(false);
    }
  }

  async function copyResult() {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return <div className="explorer-shell">
    <div className="explorer-form">
      <div className="eyebrow">REQUEST CONFIGURATION</div>
      <label>API key test<input value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk_test_..." type="password" autoComplete="off"/></label>
      <label>Amount · IDR<input value={amount} onChange={e => setAmount(e.target.value)} inputMode="numeric"/></label>
      <label>Payment method<select value={method} onChange={e => setMethod(e.target.value)}><option value="qris">QRIS</option><option value="va">Virtual account</option><option value="card">Card</option><option value="ewallet">E-wallet</option></select></label>
      <button className="button button-dark" disabled={busy || !apiKey || !amount || Number(amount) <= 0} onClick={runRequest}><Play size={14}/>{busy ? "Mengirim request..." : "Kirim request"}</button>
      <p className="explorer-note">Gunakan API key test. Request akan dikirim ke backend RinnAPI pada domain ini.</p>
    </div>
    <div className="explorer-response">
      <div className="terminal-top"><span>RESPONSE BODY</span><button onClick={copyResult} disabled={!result} aria-label="Salin response">{copied ? <Check size={14}/> : <Copy size={14}/>}</button></div>
      <pre><code>{result || "Menunggu request. Respons API akan muncul di sini."}</code></pre>
    </div>
  </div>;
}
