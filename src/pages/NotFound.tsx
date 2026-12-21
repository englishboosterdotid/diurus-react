import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "../components/ui";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f4ec] px-6 text-center">
      <Link to="/" aria-label="Diurus — beranda">
        <Logo />
      </Link>
      <p className="mt-8 text-[12px] font-semibold uppercase tracking-[0.14em] text-brand">404</p>
      <h1 className="mt-2 text-[28px] font-bold tracking-[-0.03em] text-ink">Halaman tidak ditemukan</h1>
      <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">
        Alamat yang Anda buka tidak tersedia di aplikasi React ini. Periksa kembali tautannya atau mulai dari beranda.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Link to="/" className="btn btn-dark btn-sm">
          <ArrowLeft size={14} />
          Ke beranda
        </Link>
        <Link to="/dashboard" className="btn btn-light btn-sm">
          Ops Console
        </Link>
        <Link to="/portal" className="btn btn-light btn-sm">
          Portal klien
        </Link>
      </div>
    </div>
  );
}
