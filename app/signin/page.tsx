import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function SignInPage() {
  return <main id="main" className="auth-page"><div className="auth-aside"><div className="eyebrow">RINNAPI / DEVELOPER ACCESS</div><h1 className="display-2">Masuk ke ruang kerjamu.</h1><p>Kelola API key, pantau charge, dan periksa pengiriman webhook dari satu workspace.</p></div><div className="auth-main"><div className="eyebrow">ACCOUNT / SIGN IN</div><h2 className="display-2" style={{ fontSize: "2.5rem", marginTop: 16 }}>Selamat datang kembali.</h2><AuthForm mode="signin"/><p className="auth-switch">Belum punya akun? <Link href="/signup">Buat akun</Link></p></div></main>;
}
