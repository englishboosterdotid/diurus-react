import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Building, Shield } from "lucide-react";
import { Logo } from "../components/ui";
import { useAuth } from "../lib/auth";

export function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextParam = params.get("next");
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") && !nextParam.startsWith("/login") ? nextParam : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate(next ?? (user.role === "ops" ? "/dashboard" : "/portal"), { replace: true });
    }
  }, [user, loading, next, navigate]);

  async function doLogin(mail: string, pass: string) {
    setError(null);
    setBusy(true);
    try {
      const u = await login(mail, pass);
      navigate(next ?? (u.role === "ops" ? "/dashboard" : "/portal"), { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Email atau password salah.");
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void doLogin(email, password);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f4ec]">
      <header className="border-b border-[#e3dfd2]">
        <div className="wrap flex h-[68px] items-center justify-between">
          <Link to="/" aria-label="Diurus — beranda">
            <Logo />
          </Link>
          <Link to="/" className="btn btn-light btn-sm">
            <ArrowLeft size={14} />
            Beranda
          </Link>
        </div>
      </header>

      <main className="wrap flex flex-1 items-start justify-center py-10 lg:py-16">
        <div className="w-full max-w-[440px]">
          <div className="card p-6 sm:p-8">
            <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-brand">Masuk</p>
            <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-[-0.03em] text-ink">Satu pintu untuk tim dan klien</h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
              Tim Diurus masuk ke Ops Console. Pemilik usaha masuk ke Portal Klien untuk approval konten, review, booking, dan laporan.
            </p>

            {error && (
              <div className="mt-5 rounded-[14px] border border-[#f3cdc1] bg-[#fbe8e2] px-4 py-3 text-[13px] font-medium text-[#a23f24]">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-[12.5px] font-medium text-[#43534e]">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field"
                  placeholder="nama@diurus.id"
                  autoComplete="username"
                  required
                />
              </div>
              <div>
                <label htmlFor="password" className="mb-1.5 block text-[12.5px] font-medium text-[#43534e]">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>
              <button type="submit" disabled={busy} className="btn btn-dark w-full">
                {busy ? "Memeriksa…" : "Masuk"}
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-[11.5px] font-medium uppercase tracking-[0.08em] text-muted">
              <span className="h-px flex-1 bg-[#e3e8e3]" />
              atau akun demo
              <span className="h-px flex-1 bg-[#e3e8e3]" />
            </div>

            <div className="space-y-2.5">
              <button type="button" disabled={busy} onClick={() => void doLogin("qomar@diurus.id", "diurus123")} className="btn btn-brand w-full justify-between">
                <span className="inline-flex items-center gap-2">
                  <Shield size={15} />
                  Masuk sebagai tim Diurus
                </span>
                <span className="text-[11.5px] font-medium opacity-80">Ops Console</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void doLogin("senyum-sehat@klien.diurus.id", "diurus123")}
                className="btn btn-light w-full justify-between"
              >
                <span className="inline-flex items-center gap-2">
                  <Building size={15} />
                  Masuk sebagai klien demo
                </span>
                <span className="text-[11.5px] font-medium text-muted">Klinik Gigi Senyum Sehat</span>
              </button>
            </div>

            <div className="mt-6 rounded-[14px] bg-[#f7f9f7] p-4 text-[12px] leading-relaxed text-muted">
              <p className="font-semibold text-ink">Akun demo lain</p>
              <p className="mt-1.5">
                Ops: <code className="text-ink">qomar@diurus.id</code>. Klien: <code className="text-ink">&lt;id-klien&gt;@klien.diurus.id</code> — misalnya{" "}
                <code className="text-ink">paw-care@klien.diurus.id</code>, <code className="text-ink">pak-karto@klien.diurus.id</code>,{" "}
                <code className="text-ink">english-camp@klien.diurus.id</code>. Semua password: <code className="text-ink">diurus123</code>.
              </p>
            </div>
          </div>
          <p className="mt-4 text-center text-[11.5px] leading-relaxed text-muted">
            Frontend React memanggil JSON API di Worker Hono yang sama (cookie sesi httpOnly). Untuk produksi, ganti hash SHA-256 ke PBKDF2 atau penyedia auth.
          </p>
        </div>
      </main>
    </div>
  );
}
