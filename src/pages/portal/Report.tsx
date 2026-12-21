import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, Download, Sparkles } from "lucide-react";
import { SourceBreakdown } from "../../components/Booking";
import { Funnel, Pill, ProgressBar, Stars } from "../../components/ui";
import { summarizeBookings } from "../../lib/bookings";
import { usePortal } from "../../lib/data";
import { dayMonth, parseChannels, pct, rupiah, shortIDR } from "../../lib/format";
import { useVerticals } from "../../lib/useVerticals";
import { getVertical } from "../../lib/verticals";

export function PortalReportPage() {
  const { data } = usePortal();
  const { verticals } = useVerticals();
  if (!data) return null;

  const { user, client, content, reviews, patients, bookings } = data;
  const preview = user.role === "ops";
  const href = (path: string) => (preview ? `${path}?client=${client.id}` : path);
  const pack = getVertical(verticals, client.vertical);
  const bookingSummary = summarizeBookings(bookings);
  const published = content.filter((c) => c.status === "published").sort((a, b) => a.date.localeCompare(b.date));
  const replied = reviews.filter((r) => r.replied).sort((a, b) => b.date.localeCompare(a.date));
  const attended = patients.filter((p) => p.status === "attended");
  const booked = patients.filter((p) => p.status === "booked");
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : client.rating;
  const firstName = client.contactName.split(" ")[0];
  const contentPct = pct(client.contentPublished, client.contentTarget);
  const recallPct = pct(client.recallBooked, client.recallDue);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-brand">Laporan bulanan · Desember 2026</p>
          <h1 className="mt-1.5 text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">{client.name}</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Ringkasan pekerjaan Diurus bulan ini untuk {pack.label.toLowerCase()} Anda, dalam bahasa yang bisa langsung dibaca pemilik usaha.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Pill tone="green">{client.tier === "Pilot" ? "Pilot 30 hari" : `Paket ${client.tier}`}</Pill>
          <button type="button" onClick={() => window.print()} className="btn btn-light btn-sm">
            <Download size={14} />
            Cetak / simpan PDF
          </button>
        </div>
      </div>

      <section className="overflow-hidden rounded-[24px] bg-ink p-6 text-[#dbe8e3] sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#8fb6a9]">Catatan untuk {firstName}</p>
            <h2 className="mt-3 text-[22px] font-bold leading-snug tracking-[-0.025em] text-white sm:text-[26px]">
              {client.contentPublished} konten terbit, {client.newReviews} review baru, {client.recallBooked} booking recall — {shortIDR(client.recovered)} nilai
              kembali tercatat.
            </h2>
            <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-[#b9cfc8]">
              {recallPct > 0
                ? `Dari ${client.recallDue} ${pack.customerNoun} yang jatuh tempo, ${client.recallBooked} sudah booking ulang (${recallPct}%) dan ${client.recallAttended} sudah hadir. `
                : ""}
              {client.health === "green"
                ? "Fondasi digital bulan ini sehat. Fokus bulan depan: menjaga ritme konten dan menambah review baru."
                : "Ada beberapa titik yang perlu dirapikan bulan depan — terutama respons WhatsApp dan kelengkapan profil Google Business."}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[16px] bg-white/[0.06] p-4">
              <p className="text-[11.5px] text-[#8fb6a9]">Aksi lokal selesai</p>
              <p className="mt-1.5 text-[26px] font-bold leading-none text-white">{client.ala}</p>
            </div>
            <div className="rounded-[16px] bg-white/[0.06] p-4">
              <p className="text-[11.5px] text-[#8fb6a9]">Nilai kembali</p>
              <p className="mt-1.5 text-[26px] font-bold leading-none text-white">{shortIDR(client.recovered)}</p>
            </div>
            <div className="rounded-[16px] bg-white/[0.06] p-4">
              <p className="text-[11.5px] text-[#8fb6a9]">Rating Google</p>
              <p className="mt-1.5 text-[26px] font-bold leading-none text-white">{avgRating.toFixed(1)}</p>
            </div>
            <div className="rounded-[16px] bg-white/[0.06] p-4">
              <p className="text-[11.5px] text-[#8fb6a9]">Klik WhatsApp</p>
              <p className="mt-1.5 text-[26px] font-bold leading-none text-white">{client.waClicks}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="card p-5">
          <p className="text-[13px] font-medium text-muted">Konten terbit</p>
          <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">
            {client.contentPublished}
            <span className="text-[16px] font-semibold text-muted">/{client.contentTarget}</span>
          </p>
          <div className="mt-3">
            <ProgressBar value={contentPct} tone={client.tone} />
          </div>
          <p className="mt-2 text-[12px] text-muted">{contentPct}% dari target bulan ini</p>
        </div>
        <div className="card p-5">
          <p className="text-[13px] font-medium text-muted">Review baru</p>
          <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">+{client.newReviews}</p>
          <div className="mt-3 flex items-center gap-2">
            <Stars rating={Math.round(client.rating)} />
            <span className="text-[12px] text-muted">{client.rating.toFixed(1)}</span>
          </div>
          <p className="mt-2 text-[12px] text-muted">{replied.length} review dibalas bulan ini</p>
        </div>
        <div className="card p-5">
          <p className="text-[13px] font-medium text-muted">Booking recall</p>
          <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">{client.recallBooked}</p>
          <div className="mt-3">
            <ProgressBar value={recallPct} tone={client.tone} />
          </div>
          <p className="mt-2 text-[12px] text-muted">
            {client.recallDue > 0 ? `${recallPct}% dari ${client.recallDue} ${pack.customerNoun} jatuh tempo` : "Tidak termasuk paket"}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-[13px] font-medium text-muted">Nilai booking kembali</p>
          <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">{shortIDR(client.recovered)}</p>
          <p className="mt-3 text-[12px] text-muted">{rupiah(client.recovered)}</p>
          <p className="mt-1 text-[12px] text-muted">
            dari {client.recallAttended} {pack.customerNoun} yang hadir
          </p>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <section className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Dari minat ke kunjungan</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">Alur penuh bulan ini — bukan berhenti di klik WA</p>
            </div>
            <Pill tone="outline">Terlacak</Pill>
          </div>
          <div className="mt-5">
            <Funnel
              stages={[
                { label: "Klik WA", value: client.waClicks, hint: "tautan wa.me dari konten & GBP" },
                { label: "Chat WA masuk", value: client.waChats, hint: `${pct(client.waChats, client.waClicks)}% dari klik` },
                { label: "Booking tercatat", value: bookingSummary.total, hint: `${bookingSummary.bySource.length} sumber` },
                { label: "Hadir", value: bookingSummary.attended, hint: `${pct(bookingSummary.attended, bookingSummary.total)}% dari booking` },
              ]}
            />
          </div>
          <p className="mt-4 rounded-[12px] bg-[#f7f9f7] px-3.5 py-3 text-[11.5px] leading-relaxed text-muted">
            Booking tercatat mencakup semua sumber (WA, DM, Google Maps, telepon, walk-in, referral, recall). Chat WA hanya salah satu pintu masuk —{" "}
            {pack.customerNoun} yang mampir langsung atau menelepon tetap dihitung selama dicatat di menu Booking.
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Sumber booking bulan ini</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">
                {bookingSummary.total} booking aktif · {shortIDR(bookingSummary.value)} nilai · {bookingSummary.attended} hadir
              </p>
            </div>
            <Link to={href("/portal/bookings")} className="shrink-0 text-[12.5px] font-semibold text-brand hover:underline">
              Kelola
            </Link>
          </div>
          <div className="mt-4">
            <SourceBreakdown rows={bookings} />
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">Konten yang terbit</h2>
            <Pill tone="green">{published.length}</Pill>
          </div>
          {published.length === 0 ? (
            <p className="mt-4 rounded-xl bg-[#f7f9f7] p-4 text-[12.5px] leading-relaxed text-muted">Belum ada konten yang terbit bulan ini.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {published.slice(0, 8).map((c) => (
                <li key={c.id} className="border-b border-[#f1f4f1] pb-3 last:border-0 last:pb-0">
                  <p className="text-[13px] font-semibold leading-snug text-ink">{c.title}</p>
                  <p className="mt-1 text-[11.5px] text-muted">
                    {dayMonth(c.date)} · {c.format} · {parseChannels(c.channels).join(", ")}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <Link to={href("/portal/content")} className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand hover:underline">
            Semua konten
            <ArrowRight size={13} />
          </Link>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">Review yang dibalas</h2>
            <Pill tone="green">{replied.length}</Pill>
          </div>
          {replied.length === 0 ? (
            <p className="mt-4 rounded-xl bg-[#f7f9f7] p-4 text-[12.5px] leading-relaxed text-muted">Belum ada review yang dibalas bulan ini.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {replied.slice(0, 6).map((r) => (
                <li key={r.id} className="border-b border-[#f1f4f1] pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-semibold text-ink">{r.author}</p>
                    <Stars rating={r.rating} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted">{r.draftReply || r.text}</p>
                </li>
              ))}
            </ul>
          )}
          <Link to={href("/portal/reviews")} className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand hover:underline">
            Kelola review
            <ArrowRight size={13} />
          </Link>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">Recall yang kembali</h2>
            <Pill tone="green">{attended.length + booked.length}</Pill>
          </div>
          {attended.length + booked.length === 0 ? (
            <p className="mt-4 rounded-xl bg-[#f7f9f7] p-4 text-[12.5px] leading-relaxed text-muted">
              {client.recallDue > 0 ? "Belum ada booking recall yang tercatat bulan ini." : `Paket ${client.tier} belum termasuk recall otomatis.`}
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {[...attended, ...booked].slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 border-b border-[#f1f4f1] pb-3 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-ink">{p.name}</p>
                    <p className="mt-0.5 truncate text-[11.5px] text-muted">{p.treatment}</p>
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-ink">{shortIDR(p.value)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to={href("/portal/recall")} className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand hover:underline">
            Detail recall
            <ArrowRight size={13} />
          </Link>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <section className="card p-5 sm:p-6">
          <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Rencana bulan depan</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">Disusun dari pilar konten dan aturan recall pack {pack.label}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Pilar konten</p>
              <ul className="mt-2.5 space-y-2">
                {pack.pillars.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-[13px] leading-snug text-[#26332f]">
                    <Sparkles size={14} className="mt-0.5 shrink-0 text-brand" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Recall {pack.customerNoun}</p>
              <ul className="mt-2.5 space-y-2">
                {pack.recallRules.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-[13px] leading-snug text-[#26332f]">
                    <CalendarClock size={14} className="mt-0.5 shrink-0 text-brand" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Cara kami menghitung</h2>
          <ul className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-muted">
            <li>
              <span className="font-semibold text-ink">Aksi lokal selesai</span> — konten terbit, review dibalas, booking WA, dan recall yang ditangani tim Diurus.
            </li>
            <li>
              <span className="font-semibold text-ink">Klik WA</span> — klik tautan wa.me dari konten atau Google Business. Ini sinyal minat, belum tentu booking.
            </li>
            <li>
              <span className="font-semibold text-ink">Chat WA masuk</span> — percakapan WhatsApp baru yang masuk dari klik tersebut dalam sebulan.
            </li>
            <li>
              <span className="font-semibold text-ink">Booking tercatat</span> — booking di menu Booking (semua sumber: WA, DM, Google Maps, telepon, walk-in,
              referral, recall), tidak termasuk yang dibatalkan.
            </li>
            <li>
              <span className="font-semibold text-ink">Nilai booking kembali</span> — estimasi nilai layanan dari {pack.customerNoun} yang booking lewat recall dan
              tercatat hadir.
            </li>
          </ul>
          <div className="mt-4 rounded-[14px] bg-[#f7f9f7] p-4 text-[12px] leading-relaxed text-muted">
            <p className="font-semibold text-ink">Kepatuhan iklan</p>
            <p className="mt-1.5">{pack.complianceNote}</p>
            <p className="mt-1.5 italic">{pack.disclaimer}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
