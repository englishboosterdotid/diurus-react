import { Link } from "react-router-dom";
import { ArrowUpRight, Check, ChevronDown, Menu } from "lucide-react";
import type { VerticalPack } from "../lib/types";
import { Logo } from "./ui";

const NAV_LINKS: [string, string][] = [
  ["#masalah", "Masalah"],
  ["#cara-kerja", "Cara kerja"],
  ["#fitur", "Fitur"],
  ["#vertikal", "Vertical"],
  ["#harga", "Harga"],
  ["#faq", "FAQ"],
];

export function MarketingNav({ verticals, pack }: { verticals: VerticalPack[]; pack?: VerticalPack }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e3dfd2] bg-[#f7f4ec]/90 backdrop-blur">
      <div className="wrap flex h-[68px] items-center justify-between gap-4">
        <Link to="/" aria-label="Diurus — beranda" className="shrink-0">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-7 text-[13.5px] font-medium text-[#43534e] lg:flex" aria-label="Navigasi utama">
          {NAV_LINKS.map(([href, label]) => (
            <a key={href} href={`/${href}`} className="hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {pack && verticals.length > 0 && (
            <details className="relative hidden md:block">
              <summary
                className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-[#ddd8c9] bg-white/60 px-3.5 text-[12.5px] font-semibold text-[#43534e] transition-colors hover:border-[#b9b3a2] hover:text-ink [&::-webkit-details-marker]:hidden"
                aria-label="Pilih vertical untuk melihat harga"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: pack.tone }} />
                {pack.label.split(" / ")[0]}
                <ChevronDown size={13} />
              </summary>
              <div className="absolute right-0 top-12 z-50 max-h-[70vh] w-[280px] overflow-auto rounded-[18px] border border-[#e0ddd1] bg-white p-2 shadow-[0_24px_60px_-30px_rgba(12,29,26,0.45)]">
                <p className="px-2.5 pb-1 pt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">Lihat harga untuk</p>
                {verticals.map((v) => (
                  <a
                    key={v.id}
                    href={`/?v=${v.id}#harga`}
                    className={`flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-[12.5px] font-medium ${
                      v.id === pack.id ? "bg-[#eef4f1] text-ink" : "text-[#4b5b56] hover:bg-[#f7f9f7]"
                    }`}
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: v.tone }} />
                    <span className="truncate">{v.label}</span>
                    {v.id === pack.id && <Check size={13} className="ml-auto shrink-0 text-brand" />}
                  </a>
                ))}
              </div>
            </details>
          )}
          <Link to="/login" className="hidden text-[13px] font-semibold text-[#43534e] hover:text-ink sm:inline">
            Masuk
          </Link>
          <Link to="/dashboard" className="btn btn-light btn-sm hidden sm:inline-flex">
            Demo dashboard
          </Link>
          <Link to="/audit" className="btn btn-dark btn-sm">
            Audit gratis
            <ArrowUpRight size={14} />
          </Link>
          <details className="relative lg:hidden">
            <summary
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-[#d5dbd4] text-ink [&::-webkit-details-marker]:hidden"
              aria-label="Buka menu"
            >
              <Menu size={18} />
            </summary>
            <div className="absolute right-0 top-12 z-50 max-h-[75vh] w-[250px] overflow-auto rounded-2xl border border-[#e3dfd2] bg-white p-2 shadow-xl">
              {NAV_LINKS.map(([href, label]) => (
                <a key={href} href={`/${href}`} className="block rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-[#33433f] hover:bg-[#f4f6f4]">
                  {label}
                </a>
              ))}
              {pack && (
                <>
                  <p className="px-3 pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">Harga untuk</p>
                  {verticals.map((v) => (
                    <a
                      key={v.id}
                      href={`/?v=${v.id}#harga`}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium ${
                        v.id === pack.id ? "bg-[#eef4f1] text-ink" : "text-[#33433f] hover:bg-[#f4f6f4]"
                      }`}
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: v.tone }} />
                      {v.label}
                    </a>
                  ))}
                </>
              )}
              <Link to="/login" className="block rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-[#33433f] hover:bg-[#f4f6f4]">
                Masuk
              </Link>
              <Link to="/dashboard" className="block rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-[#33433f] hover:bg-[#f4f6f4]">
                Demo dashboard
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter({ verticals, pack }: { verticals: VerticalPack[]; pack?: VerticalPack }) {
  const active = pack ?? verticals[0];
  return (
    <footer className="bg-ink pb-10 pt-16 text-[#c4d6d0]">
      <div className="wrap">
        <div className="grid gap-10 pb-12 lg:grid-cols-[1.3fr_0.7fr_0.7fr_0.8fr]">
          <div>
            <Logo onDark />
            <p className="mt-4 max-w-[300px] text-[13px] leading-relaxed text-[#9dbab0]">
              Pemasaran lokal untuk {pack ? pack.label.toLowerCase() : "klinik, salon, dan usaha lokal"} dan {Math.max(0, verticals.length - 1)} vertical usaha lain di
              Indonesia. Konten, WhatsApp, review, recall — satu alur, satu laporan.
            </p>
            <p className="mt-4 text-[12px] text-[#7f9a91]">Bandung · melayani kota lain lewat daftar tunggu</p>
          </div>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#e8f0ec]">Layanan</p>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              {active && (
                <li>
                  <a href={`/?v=${active.id}#harga`} className="hover:text-white">
                    Harga {active.label.split(" / ")[0]}
                  </a>
                </li>
              )}
              <li>
                <a href="/#vertikal" className="hover:text-white">
                  Vertical pack
                </a>
              </li>
              <li>
                <a href="/#pilot" className="hover:text-white">
                  Pilot &amp; Founding
                </a>
              </li>
              <li>
                <a href="/#fitur" className="hover:text-white">
                  Fitur
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#e8f0ec]">Demo</p>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              <li>
                <Link to="/login" className="hover:text-white">
                  Masuk (ops / klien)
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white">
                  Ops console
                </Link>
              </li>
              <li>
                <Link to="/portal" className="hover:text-white">
                  Portal klien
                </Link>
              </li>
              <li>
                <Link to="/audit" className="hover:text-white">
                  Audit gratis
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#e8f0ec]">Kontak</p>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              <li>
                <a href="https://wa.me/6281234567890" className="hover:text-white">
                  WhatsApp: 0812-3456-7890
                </a>
              </li>
              <li>
                <a href="mailto:halo@diurus.id" className="hover:text-white">
                  halo@diurus.id
                </a>
              </li>
            </ul>
            <p className="mt-4 text-[11.5px] leading-relaxed text-[#7f9a91]">Nomor &amp; email masih placeholder — ganti sebelum publikasi.</p>
          </div>
        </div>
        {verticals.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 pt-6 text-[12px] text-[#9dbab0]">
            <span className="font-semibold text-[#e8f0ec]">Harga per vertical:</span>
            {verticals.map((v) => (
              <a
                key={v.id}
                href={`/?v=${v.id}#harga`}
                className={`inline-flex items-center gap-1.5 hover:text-white ${active && v.id === active.id ? "font-semibold text-white" : ""}`}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: v.tone }} />
                {v.label.split(" / ")[0]}
              </a>
            ))}
          </div>
        )}
        <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-[11.5px] text-[#7f9a91] sm:flex-row">
          <p>© 2026 Diurus. Nama merek &amp; domain masih bekerja (D4 di PRD).</p>
          <p>Frontend React + Vite · backend Hono + D1 di Cloudflare Workers.</p>
        </div>
      </div>
    </footer>
  );
}
