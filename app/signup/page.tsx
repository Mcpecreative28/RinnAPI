import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function SignUpPage() {
  return <main id="main" className="auth-page"><div className="auth-aside"><div className="eyebrow">RINNAPI / DEVELOPER ACCESS</div><h1 className="display-2">Mulai dari lingkungan test.</h1><p>Buat workspace untuk mengelola kredensial dan menguji kontrak API sebelum integrasi produksi.</p></div><div className="auth-main"><div className="eyebrow">ACCOUNT / SIGN UP</div><h2 className="display-2" style={{ fontSize: "2.5rem", marginTop: 16 }}>Buat akun developer.</h2><AuthForm mode="signup"/><p className="auth-switch">Sudah punya akun? <Link href="/signin">Masuk</Link></p></div></main>;
}
