"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const result = mode === "signup"
        ? await authClient.signUp.email({ name, email, password, callbackURL: "/dashboard" })
        : await authClient.signIn.email({ email, password, callbackURL: "/dashboard" });
      if (result.error) setError(result.error.message ?? "Autentikasi gagal. Periksa data dan coba kembali.");
      else if (mode === "signup") setNotice("Akun dibuat. Buka email untuk menyelesaikan verifikasi sebelum masuk.");
      else router.push("/dashboard");
    } catch { setError("Layanan autentikasi belum siap. Periksa konfigurasi server."); }
    finally { setBusy(false); }
  }

  async function social(provider: "google" | "github") {
    setBusy(true); setError("");
    try {
      const result = await authClient.signIn.social({ provider, callbackURL: "/dashboard" });
      if (result.error) setError(result.error.message ?? "OAuth belum tersedia.");
    } catch { setError("OAuth belum dikonfigurasi untuk provider ini."); }
    finally { setBusy(false); }
  }

  return <div className="auth-panel">
    <form onSubmit={submit}>
      {mode === "signup" && <label>Nama<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="Nama lengkap"/></label>}
      <label>Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="nama@domain.com"/></label>
      <label>Password<input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==="signup"?"new-password":"current-password"} placeholder="Minimal 8 karakter"/></label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {notice && <p className="auth-notice" role="status">{notice}</p>}
      <button className="button button-dark" disabled={busy}>{busy ? "Memproses..." : mode === "signup" ? "Buat akun" : "Masuk"}</button>
    </form>
    <div className="auth-divider">ATAU LANJUTKAN DENGAN</div>
    <div className="auth-social"><button type="button" onClick={()=>social("google")} disabled={busy}>Google</button><button type="button" onClick={()=>social("github")} disabled={busy}>GitHub</button></div>
    <p className="auth-footnote">OAuth memerlukan client ID dan secret pada environment server.</p>
  </div>;
}
