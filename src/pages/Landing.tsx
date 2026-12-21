import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CalendarClock, Check, MessageCircle, ShieldCheck, Sparkles, Star, TrendingUp, Wallet, X } from "lucide-react";
import { MarketingFooter, MarketingNav } from "../components/Marketing";
import { PricingBlock } from "../components/Pricing";
import { Pill, ScoreRing } from "../components/ui";
import { shortIDR } from "../lib/format";
import { useVerticals } from "../lib/useVerticals";
import { getVertical, pricingFrom } from "../lib/verticals";
import type { VerticalPack } from "../lib/types";

function VerticalCard({ v, onSelect }: { v: VerticalPack; onSelect: (id: string) => void }) {
  return (
    <article className="card flex flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.08em]" style={{ color: v.tone }}>
          <span className="h-2 w-2 rounded-full" style={{ background: v.tone }} />
          {v.tag}
        </span>
        <span className="rounded-full border border-[#e2e6e0] bg-[#f7f8f6] px-2.5 py-1 text-[10.5px] font-semibold text-[#4b5b56]">{v.badge}</span>
      </div>
      <h3 className="mt-3 text-[19px] font-bold leading-snug tracking-[-0.02em] text-ink">{v.label}</h3>
      <p className="mt-2 text-[13px] leading-relaxed text-[#55655f]">{v.desc}</p>
      <ul className="mt-4 space-y-1.5">
        {v.recallRules.slice(0, 3).map((r) => (
          <li key={r} className="flex items-start gap-2 text-[12.5px] text-[#33433f]">
            <CalendarClock size={13} className="mt-0.5 shrink-0" />
            {r}
          </li>
        ))}
        {v.recallRules.length > 3 && <li className="pl-5 text-[11.5px] text-muted">+{v.recallRules.length - 3} aturan lain</li>}
      </ul>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#edf0ec] pt-3">
        <p className="text-[12px] font-medium text-muted">
          Mulai {shortIDR(pricingFrom(v))}/bln · pilot {shortIDR(v.pilot)}
        </p>
        <button type="button" onClick={() => onSelect(v.id)} className="text-[12px] font-semibold text-brand hover:underline">
          Lihat harga
        </button>
      </div>
    </article>
  );
}

const COMPARE: { label: string; diurus: boolean; agency: boolean; tool: boolean; freelance: boolean }[] = [
  { label: "Harga pasti di depan, tanpa rentang", diurus: true, agency: false, tool: true, freelance: false },
  { label: "Compliance gate iklan kesehatan", diurus: true, agency: false, tool: false, freelance: false },
  { label: "Konten + WhatsApp + review + recall satu alur", diurus: true, agency: false, tool: false, freelance: false },
  { label: "Recall {noun} & recovered revenue tercatat", diurus: true, agency: false, tool: false, freelance: false },
  { label: "Laporan bulanan dengan angka yang bisa ditelusuri", diurus: true, agency: true, tool: true, freelance: false },
  { label: "Tim manusia yang approve sebelum terbit", diurus: true, agency: true, tool: false, freelance: true },
];

function FAQ() {
  const items: [string, string][] = [
    [
      "Vertical apa saja yang dilayani?",
      "Tiga vertical inti: klinik gigi, klinik estetika, dan salon. Ditambah delapan pack lain: klinik hewan & pet grooming, klinik fisioterapi & rehab, bengkel servis berkala, barbershop, spa & massage, sangkal putung/terapi tradisional, bimbel & les privat, dan kursus bahasa Inggris / Kampung Inggris. Setiap pack punya pilar konten, aturan recall, dan guardrail sendiri.",
    ],
    [
      "Bagaimana Diurus melayani sangkal putung?",
      "Dengan guardrail paling ketat: hanya praktik berizin/STPT, tanpa klaim sembuh, tanpa before–after, tanpa diagnosis, dan disclaimer medis di setiap konten. PRD kami menyarankan menunda vertical ini 12 bulan karena risiko regulasi — pack tersedia terbatas, bukan produk utama.",
    ],
    [
      "Bimbel dan kursus bahasa — apa bedanya?",
      "Bimbel sekolah musiman mengikuti tahun ajaran (skor 20/35). Kursus bahasa dengan intake bergulir seperti Kampung Inggris (batch 10 & 25, paket 2 minggu–3 bulan) non-musiman dan punya siklus recall alumni sendiri: check-in H+3, upsell level H-7, referral H+7, win-back alumni 60 hari (skor 28/35).",
    ],
    [
      "Apakah Diurus menyediakan jasa shooting?",
      "Tidak. Klien mengirim raw video lewat link (Drive atau WhatsApp) maksimal H-7 sebelum jadwal tayang, lalu kami yang mengedit. Kami sediakan panduan rekam 60 detik: 3 angle, cahaya cukup, tanpa klaim medis, dan tanpa pasien tanpa izin tertulis.",
    ],
    [
      "Bagaimana klaim iklan dijaga?",
      "Setiap draft melewati compliance check sebelum masuk antrian approval Anda: frasa klaim terlarang diblokir, before–after wajib izin + disclaimer, dan tidak ada janji hasil. Manusia tetap yang menyetujui sebelum terbit — AI tidak pernah publish langsung.",
    ],
    [
      "Apakah data pasien aman?",
      "Data disimpan di Cloudflare D1 dengan akses berbasis peran: klien hanya melihat datanya sendiri. Impor recall hanya memuat field non-klinis, opt-in dicatat, dan opt-out dihormati.",
    ],
    [
      "Pilot 30 hari itu apa?",
      "Produk terpisah untuk klien yang belum punya bukti sosial: sekali bayar, tanpa kontrak, scope Quick Win — optimasi Google Business, 12 konten untuk 2 channel, review request, recall satu daftar, dan laporan hari ke-30. Kalau lanjut ≤7 hari, bulan pilot dihitung sebagai bulan pertama Founding.",
    ],
    [
      "Kontrak minimum berapa lama?",
      "Founding Clinic 6 bulan dengan harga dikunci. Setelah itu retainer bulanan, bisa berhenti dengan pemberitahuan 30 hari. Pilot 30 hari tanpa kontrak.",
    ],
  ];
  return (
    <div className="mt-8 divide-y divide-[#e3dfd2] border-y border-[#e3dfd2]">
      {items.map(([q, a]) => (
        <details key={q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15.5px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {q}
            <span className="shrink-0 text-muted transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 max-w-[760px] text-[14px] leading-relaxed text-[#55655f]">{a}</p>
        </details>
      ))}
    </div>
  );
}

export function LandingPage() {
  const { verticals, error } = useVerticals();
  const [params, setParams] = useSearchParams();
  const pack = getVertical(verticals, params.get("v"));
  const core = verticals.filter((v) => v.group === "core");
  const other = verticals.filter((v) => v.group !== "core");

  useEffect(() => {
    if (pack) document.title = `Diurus — Pemasaran lokal untuk ${pack.label}, diurus sampai tuntas`;
  }, [pack]);

  function selectVertical(id: string) {
    setParams({ v: id }, { replace: true, preventScrollReset: true });
  }

  if (!pack) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[13px] text-muted">
        {error ?? "Memuat halaman…"}
      </div>
    );
  }

  return (
    <div className="overflow-x-clip">
      <MarketingNav verticals={verticals} pack={pack} />

      <section className="relative">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="wrap relative grid items-center gap-12 pb-16 pt-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:pb-24 lg:pt-20">
          <div className="anim-up">
            <span className="eyebrow rounded-full border border-[#d5dbd4] px-3 py-1.5 text-brand">
              Untuk {pack.label} &amp; {Math.max(0, verticals.length - 1)} vertical lokal lain
            </span>
            <h1 className="mt-6 text-[42px] font-bold leading-[0.99] tracking-[-0.045em] text-ink sm:text-[56px] lg:text-[64px]">
              Anda urus {pack.customerNoun}.
              <br />
              Pemasaran {pack.heroNoun}
              <br />
              biar <span className="font-serif font-normal italic tracking-[-0.02em] text-brand">diurus.</span>
            </h1>
            <p className="mt-6 max-w-[500px] text-[16px] leading-relaxed text-[#43534e] sm:text-[17px]">
              Konten yang patuh aturan, WhatsApp, review Google, dan <strong className="font-semibold text-ink">recall {pack.customerNoun}</strong> dalam satu
              alur. Anda cukup approve dari HP — sisanya kami urus sampai ada laporan angkanya.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/audit" className="btn btn-dark">
                Audit gratis 30 menit
                <ArrowUpRight size={17} />
              </Link>
              <a href="#cara-kerja" className="btn btn-light">
                Lihat cara kerja
              </a>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium text-[#55655f]">
              {["Tanpa kontrak untuk pilot", "Harga pasti di depan", "Data tersimpan di Cloudflare D1"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-brand" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="anim-up rounded-[26px] border border-[#e3dfd2] bg-white p-5 shadow-[0_30px_80px_-50px_rgba(12,29,26,0.45)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-brand">Contoh ringkasan bulanan</p>
                <p className="mt-1 text-[17px] font-bold tracking-[-0.02em] text-ink">{pack.label}</p>
              </div>
              <Pill tone="green">Paket Growth</Pill>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: "Recall aktif", value: "23", hint: "booking" },
                { label: "Konten terbit", value: "18/20", hint: "bulan ini" },
                { label: "Review baru", value: "+14", hint: "rating 4,8" },
              ].map((s) => (
                <div key={s.label} className="rounded-[14px] bg-[#f7f9f7] p-3.5">
                  <p className="text-[11px] text-muted">{s.label}</p>
                  <p className="mt-1 text-[20px] font-bold leading-none tracking-[-0.03em] text-ink">{s.value}</p>
                  <p className="mt-1 text-[11px] text-muted">{s.hint}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-5 rounded-[16px] border border-[#eef1ee] p-4">
              <ScoreRing score={72} color="#0f6b5c" label="Skor digital" />
              <div className="min-w-0 flex-1 space-y-3">
                {[
                  { label: "Google Business", value: 68 },
                  { label: "Review & balasan", value: 74 },
                  { label: `Recall ${pack.customerNoun}`, value: 52 },
                ].map((d) => (
                  <div key={d.label}>
                    <div className="mb-1 flex justify-between text-[12px]">
                      <span className="font-medium text-ink">{d.label}</span>
                      <span className="text-muted">{d.value}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eef1ee]">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${d.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-4 flex items-start gap-2 text-[12px] leading-relaxed text-muted">
              <MessageCircle size={15} className="mt-0.5 shrink-0 text-brand" />
              Alur tercatat: klik WA → chat → booking → hadir → review → recall. Bukan cuma angka klik.
            </p>
          </div>
        </div>

        <div className="border-y border-[#e3dfd2] bg-[#f1ede1]">
          <div className="wrap grid grid-cols-2 gap-y-8 py-8 md:grid-cols-4">
            {[
              { big: `${verticals.length} pack`, small: `Vertical siap pakai dengan pilar konten, aturan recall, dan guardrail sendiri — termasuk ${pack.label.toLowerCase()}` },
              { big: "4 lapis", small: "Konten · WhatsApp · Review · Recall dalam satu alur" },
              { big: "30 hari", small: "Pilot pertama bisa mulai, tanpa kontrak" },
              { big: "6 slot", small: "Founding Clinic dengan harga dikunci 6 bulan" },
            ].map((s) => (
              <div key={s.big} className="px-2 md:px-6 md:first:pl-0">
                <p className="font-serif text-[32px] italic leading-none tracking-[-0.02em] text-ink">{s.big}</p>
                <p className="mt-2 max-w-[210px] text-[12px] leading-snug text-muted">{s.small}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="masalah" className="scroll-mt-20 py-20 lg:py-28">
        <div className="wrap">
          <div className="max-w-[680px]">
            <span className="eyebrow rounded-full border border-[#d5dbd4] px-3 py-1.5 text-brand">Masalah</span>
            <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[44px]">
              Bukan kurang konten. Yang bocor adalah tindak lanjutnya.
            </h2>
            <p className="mt-4 max-w-[600px] text-[15px] leading-relaxed text-[#55655f]">
              Usaha lokal sudah punya {pack.customerNoun} yang puas. Masalahnya: mereka tidak diingatkan, chat telat dibalas, dan tidak ada yang tahu konten mana
              yang benar-benar mendatangkan kunjungan.
            </p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {[
              {
                tag: "Kebocoran 1",
                title: `${pack.customerNoun[0].toUpperCase() + pack.customerNoun.slice(1)} lama tidak pernah dihubungi lagi`,
                body: "Kontrol rutin, paket yang belum selesai, pelanggan yang biasa datang tiap bulan. Tanpa diingatkan, mereka tidak datang — atau datang ke tempat lain yang lebih dulu muncul di WhatsApp-nya.",
              },
              {
                tag: "Kebocoran 2",
                title: "Chat masuk saat tim sedang melayani",
                body: `Balasan telat 3 jam, calon ${pack.customerNoun} sudah menanyakan harga ke tempat sebelah. Tidak ada auto-reply, tidak ada link booking, tidak ada catatan siapa yang sudah dibalas.`,
              },
              {
                tag: "Kebocoran 3",
                title: "Konten jalan, angka tidak tercatat",
                body: "Seminggu rajin posting, dua minggu hilang. Google Business tidak pernah di-update, review tidak dibalas, dan klik WA tidak pernah dihubungkan ke booking yang benar-benar terjadi.",
              },
            ].map((c) => (
              <article key={c.tag} className="card p-6">
                <span className="inline-flex rounded-full bg-[#fbe8e2] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#a23f24]">{c.tag}</span>
                <h3 className="mt-4 text-[19px] font-bold leading-snug tracking-[-0.02em] text-ink">{c.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#55655f]">{c.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="cara-kerja" className="scroll-mt-20 border-y border-[#e3dfd2] bg-[#f1ede1] py-20 lg:py-28">
        <div className="wrap">
          <div className="max-w-[680px]">
            <span className="eyebrow rounded-full border border-[#d5dbd4] px-3 py-1.5 text-brand">Cara kerja</span>
            <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[44px]">
              Mulai kecil, lihat angkanya, baru lanjut.
            </h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                n: "01",
                title: "Audit Kesehatan Digital",
                price: "Gratis · 30 menit",
                body: `Skor 5 dimensi: Google Business, review, konten, respons WhatsApp, dan recall ${pack.customerNoun}. Plus estimasi kebocoran rupiah per bulan.`,
              },
              {
                n: "02",
                title: "Pilot 30 Hari",
                price: `Mulai ${shortIDR(pack.pilot)} · sekali bayar`,
                body: "Quick Win: 2 channel, 12 konten, review request, recall satu daftar, dan laporan hari ke-30. Tanpa kontrak.",
              },
              {
                n: "03",
                title: "Founding Clinic",
                price: `Mulai ${shortIDR(pack.founding)}/bln × 6`,
                body: "Harga dikunci 6 bulan untuk 6 klien pertama. Bulan pilot dihitung sebagai bulan pertama bila lanjut ≤7 hari.",
              },
              {
                n: "04",
                title: "Retainer Growth / Pro",
                price: `Mulai ${shortIDR(pricingFrom(pack))}/bln`,
                body: "Konten, WhatsApp, review, recall, dan laporan bulanan berjalan terus. Upgrade kapan saja.",
              },
            ].map((s) => (
              <article key={s.n} className="card flex flex-col p-6">
                <span className="font-serif text-[30px] italic leading-none text-brand">{s.n}</span>
                <h3 className="mt-3 text-[17px] font-bold tracking-[-0.02em] text-ink">{s.title}</h3>
                <p className="mt-1 text-[12.5px] font-semibold text-brand">{s.price}</p>
                <p className="mt-2.5 text-[13px] leading-relaxed text-[#55655f]">{s.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="fitur" className="scroll-mt-20 py-20 lg:py-28">
        <div className="wrap">
          <div className="max-w-[680px]">
            <span className="eyebrow rounded-full border border-[#d5dbd4] px-3 py-1.5 text-brand">Fitur</span>
            <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[44px]">
              Satu alur tertutup, dari konten sampai booking dan recall.
            </h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "Konten + compliance gate",
                body: "Draft AI, diedit operator, lolos cek klaim terlarang sebelum masuk antrian approval Anda. Raw video dari tim Anda diedit jadi Reel.",
              },
              {
                icon: MessageCircle,
                title: "WhatsApp yang bekerja",
                body: "Auto-reply, FAQ, link booking, dan reminder H-1/H-2. Chat masuk dicatat sebagai lead; booking dari WA, DM, telepon, atau walk-in masuk buku booking.",
              },
              {
                icon: Star,
                title: "Review Google",
                body: "Review request setelah kunjungan, monitoring review baru, dan draf balasan yang cukup Anda setujui dari portal.",
              },
              {
                icon: CalendarClock,
                title: "Recall engine",
                body: `Aturan recall per vertical (${pack.recallRules.slice(0, 2).join(", ")}), reminder H-14/H-7, dan win-back. Recovered revenue tercatat.`,
              },
              {
                icon: TrendingUp,
                title: "Laporan yang jujur",
                body: "Funnel klik WA → chat → booking tercatat → hadir, rincian sumber booking, dan ringkasan naratif yang bisa dibaca pemilik usaha.",
              },
              {
                icon: ShieldCheck,
                title: "Portal klien + approval",
                body: "Anda cukup approve dari HP: konten, balasan review, booking, dan laporan bulanan ada di satu portal. Tim Diurus bisa memantau dari Ops Console.",
              },
            ].map((f) => (
              <article key={f.title} className="card p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#e9f4ef] text-brand">
                  <f.icon size={18} />
                </span>
                <h3 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-ink">{f.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#55655f]">{f.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="vertikal" className="scroll-mt-20 border-y border-[#e3dfd2] bg-[#f1ede1] py-20 lg:py-28">
        <div className="wrap">
          <div className="max-w-[680px]">
            <span className="eyebrow rounded-full border border-[#d5dbd4] px-3 py-1.5 text-brand">{verticals.length} vertical pack</span>
            <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[44px]">
              Bukan template umum. Aturannya sudah disiapkan per jenis usaha.
            </h2>
            <p className="mt-4 max-w-[600px] text-[15px] leading-relaxed text-[#55655f]">
              Tiga vertical inti sudah terbukti alurnya. Pack lain lahir dari riset kandidat — klinik hewan (32/35) dan klinik fisioterapi (30/35) terkuat —
              ditambah kursus bahasa Inggris non-musiman. Dua pack diminta khusus dilayani dengan catatan guardrail yang jujur.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {core.map((v) => (
              <article key={v.id} className="card flex flex-col p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em]" style={{ color: v.tone }}>
                    <span className="h-2 w-2 rounded-full" style={{ background: v.tone }} />
                    {v.tag}
                  </span>
                  <span className="rounded-full bg-[#e9f4ef] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-brand">Inti</span>
                </div>
                <h3 className="mt-3 text-[24px] font-bold tracking-[-0.03em] text-ink">{v.label}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#55655f]">{v.desc}</p>
                <p className="mt-5 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">Pilar konten</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {v.pillars.map((p) => (
                    <span key={p} className="rounded-full border border-[#e2e6e0] bg-[#f7f8f6] px-2.5 py-1 text-[11.5px] font-medium text-[#4b5b56]">
                      {p}
                    </span>
                  ))}
                </div>
                <p className="mt-5 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">Recall otomatis</p>
                <ul className="mt-2 space-y-1.5">
                  {v.recallRules.map((r) => (
                    <li key={r} className="flex items-start gap-2 text-[13px] text-[#33433f]">
                      <CalendarClock size={14} className="mt-0.5 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#edf0ec] pt-4">
                  <p className="text-[12px] text-muted">{v.channels}</p>
                  <button type="button" onClick={() => selectVertical(v.id)} className="shrink-0 text-[12px] font-semibold text-brand hover:underline">
                    Lihat harga
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-[22px] font-bold tracking-[-0.03em] text-ink sm:text-[26px]">{other.length} pack lain</h3>
                <p className="mt-1 max-w-[620px] text-[13.5px] leading-relaxed text-[#55655f]">
                  Direkomendasikan dari riset kandidat, satu pack kursus bahasa non-musiman, ditambah dua pack yang Anda minta. Skor adalah penilaian struktur 7
                  kriteria (maks 35).
                </p>
              </div>
              <button type="button" onClick={() => selectVertical("hewan")} className="btn btn-dark btn-sm shrink-0">
                Lihat harga per pack
                <ArrowRight size={14} />
              </button>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {other.map((v) => (
                <VerticalCard key={v.id} v={v} onSelect={selectVertical} />
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-4 rounded-[22px] border border-[#e0ddd1] bg-white/70 p-5 sm:p-6 lg:grid-cols-3">
            <div>
              <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <ShieldCheck size={15} className="text-brand" />
                Guardrail sangkal putung
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#55655f]">
                Hanya praktik berizin/STPT, tanpa klaim sembuh, tanpa before–after, tanpa diagnosis, dan disclaimer medis di setiap konten. PRD menyarankan menunda
                vertical ini 12 bulan karena risiko regulasi — pack tersedia terbatas, bukan produk utama.
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <CalendarClock size={15} className="text-brand" />
                Catatan bimbel
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#55655f]">
                Musiman mengikuti tahun ajaran dan keputusan ada di orang tua. Skor riset 20/35, jadi diposisikan sebagai paket konten + review + jadwal, dengan
                recall untuk evaluasi belajar dan perpanjangan paket.
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <Sparkles size={15} className="text-brand" />
                Catatan kursus bahasa
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#55655f]">
                Intake bergulir (batch 10 &amp; 25) membuat permintaan tetap jalan sepanjang tahun; puncaknya hanya di libur sekolah Des–Feb dan Jun–Agu. Peserta
                memutuskan sendiri, jadi recall diarahkan ke upsell level, referral, dan win-back alumni — skor 28/35.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <span className="eyebrow rounded-full border border-[#d5dbd4] px-3 py-1.5 text-brand">Kenapa Diurus</span>
              <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[44px]">
                Di antara agensi mahal dan tool yang dibiarkan sendiri.
              </h2>
            </div>
            <p className="max-w-[480px] text-[15px] leading-relaxed text-[#4b5b56] lg:justify-self-end">
              Agensi umum tidak mengurus WhatsApp dan Google Business. Tool konten generik tidak paham aturan iklan medis dan tidak punya layanan. Diurus mengisi
              celah itu dengan harga yang bisa dikutip.
            </p>
          </div>
          <div className="mt-9 overflow-x-auto rounded-[22px] border border-[#e0ddd1] bg-white">
            <table className="w-full min-w-[720px] text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-[#e3dfd2] text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                  <th className="px-5 py-4 font-semibold sm:px-6">Kebutuhan</th>
                  <th className="px-4 py-4 text-center font-semibold text-brand">Diurus</th>
                  <th className="px-4 py-4 text-center font-semibold">Agensi umum</th>
                  <th className="px-4 py-4 text-center font-semibold">Tool konten</th>
                  <th className="px-5 py-4 text-center font-semibold sm:px-6">Freelance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1ee]">
                {COMPARE.map((row) => (
                  <tr key={row.label}>
                    <td className="px-5 py-3.5 font-medium text-ink sm:px-6">{row.label.replace("{noun}", pack.customerNoun)}</td>
                    {[row.diurus, row.agency, row.tool, row.freelance].map((ok, i) => (
                      <td key={i} className="px-4 py-3.5 text-center">
                        {ok ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#e6f5ee] text-brand">
                            <Check size={13} />
                          </span>
                        ) : (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#f3f1ea] text-[#9aa5a0]">
                            <X size={13} />
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] text-muted">Perbandingan kategoris berdasarkan riset kompetitor Indonesia (Desember 2026). Harga dan fitur pesaing dapat berubah.</p>
        </div>
      </section>

      <section id="harga" className="scroll-mt-20 border-y border-[#e3dfd2] bg-[#f1ede1] py-20 lg:py-28">
        <div className="wrap">
          <div className="mx-auto max-w-[660px] text-center">
            <span className="eyebrow rounded-full border border-[#d5dbd4] px-3 py-1.5 text-brand">Harga pasti · {verticals.length} vertical</span>
            <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[44px]">Satu harga di depan. Tanpa rentang, tanpa kejutan.</h2>
            <p className="mx-auto mt-4 max-w-[540px] text-[15px] leading-relaxed text-[#55655f]">
              Pilih jenis usaha Anda di bawah. Harga menyesuaikan tiket dan kompleksitas vertical — dari barbershop Rp 599 rb sampai klinik estetika Rp 7,999 jt.
              Growth sudah termasuk konten, WhatsApp, review, dan recall.
            </p>
          </div>
          <div className="mt-10">
            <PricingBlock verticals={verticals} pack={pack} onSelect={selectVertical} />
          </div>
        </div>
      </section>

      <section id="pilot" className="scroll-mt-20 bg-ink py-20 text-[#dbe8e3] lg:py-28">
        <div className="wrap">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <span className="eyebrow rounded-full border border-white/15 px-3 py-1.5 text-[#cdeadd]">Pilot &amp; Founding</span>
              <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] text-white sm:text-[44px]">
                Belum ada klien yang bisa kami tunjukkan? Mulai dari pilot.
              </h2>
              <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-[#b9cfc8]">
                Kami belum punya studi kasus untuk vertical {pack.label.toLowerCase()}. Jadi untuk 6 klien pertama kami menawarkan harga Founding yang dikunci, dan
                satu slot Lighthouse gratis untuk satu {pack.heroNoun} bereputasi.
              </p>
              <Link to="/audit" className="btn btn-brand mt-7">
                Mulai dari audit gratis
                <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="space-y-3">
              {[
                { label: "Lighthouse Pilot", price: "Gratis · 1 slot", note: "Syarat: kontrak 30 hari, data lengkap, testimoni video, studi kasus, dan 2 referral." },
                { label: "Pilot 30 Hari", price: `${shortIDR(pack.pilot)} · sekali bayar`, note: "Quick Win 30 hari, tanpa kontrak. Lanjut ≤7 hari dihitung bulan ke-1 Founding." },
                { label: "Founding Clinic", price: `${shortIDR(pack.founding)}/bln × 6 bulan`, note: "Harga dikunci 6 bulan, setup gratis, prioritas onboarding. Sisa 6 slot." },
                { label: "Retainer Growth / Pro", price: `Mulai ${shortIDR(pricingFrom(pack))}/bln`, note: "Setelah Founding selesai. Bisa berhenti dengan pemberitahuan 30 hari." },
              ].map((row) => (
                <div key={row.label} className="flex flex-col gap-1 rounded-[18px] border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[14.5px] font-semibold text-white">{row.label}</p>
                    <p className="mt-1 max-w-[420px] text-[12.5px] leading-relaxed text-[#9dbab0]">{row.note}</p>
                  </div>
                  <p className="shrink-0 text-[14px] font-bold text-[#cdeadd]">{row.price}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 py-20 lg:py-28">
        <div className="wrap max-w-[900px]">
          <span className="eyebrow rounded-full border border-[#d5dbd4] px-3 py-1.5 text-brand">FAQ</span>
          <h2 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[44px]">Pertanyaan yang sering muncul.</h2>
          <FAQ />
        </div>
      </section>

      <section className="pb-20 lg:pb-28">
        <div className="wrap">
          <div className="relative overflow-hidden rounded-[32px] bg-[#cdeadd] px-6 py-12 sm:px-12 sm:py-16 lg:px-16">
            <div className="pointer-events-none absolute -right-20 -top-24 h-[320px] w-[320px] rounded-full border border-[#0f6b5c]/10 bg-white/30" />
            <div className="pointer-events-none absolute -bottom-24 right-24 h-[240px] w-[240px] rounded-full border border-[#0f6b5c]/10" />
            <div className="relative max-w-[620px]">
              <p className="eyebrow text-[#0b574a]">Audit Kesehatan Digital</p>
              <h2 className="mt-4 text-[34px] font-bold leading-[1.02] tracking-[-0.04em] text-ink sm:text-[48px]">
                Cek dulu di mana bocornya.
                <br />
                <span className="font-serif font-normal italic text-brand">Baru percaya.</span>
              </h2>
              <p className="mt-5 max-w-[480px] text-[15px] leading-relaxed text-[#2f4a43]">
                Gratis, 30 menit, tanpa janji jumlah pelanggan. Anda dapat scorecard 1 halaman berisi kondisi Google Business, review, konten, WhatsApp, dan
                estimasi kebocoran dari {pack.customerNoun} yang terlambat kembali.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/audit" className="btn btn-dark">
                  Mulai audit gratis
                  <ArrowUpRight size={17} />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#3f5f55]">
                  <Wallet size={14} />
                  Tanpa daftar kartu kredit · tanpa komitmen
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter verticals={verticals} pack={pack} />
    </div>
  );
}
