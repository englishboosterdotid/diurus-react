import { Link } from "react-router-dom";
import { CalendarCheck, CircleDollarSign, Star, TrendingUp } from "lucide-react";
import { SourceBreakdown } from "../../components/Booking";
import { Avatar, Funnel, Pill, ProgressBar, Stat } from "../../components/ui";
import { summarizeBookings } from "../../lib/bookings";
import { useOps } from "../../lib/data";
import { initials, pct, shortIDR } from "../../lib/format";
import { useVerticals } from "../../lib/useVerticals";
import { verticalLabel } from "../../lib/verticals";

export function OpsReportsPage() {
  const { data } = useOps();
  const { verticals } = useVerticals();
  if (!data) return null;

  const { clients, content, reviews, patients, bookings } = data;
  const ala = clients.reduce((s, c) => s + c.ala, 0);
  const published = clients.reduce((s, c) => s + c.contentPublished, 0);
  const target = clients.reduce((s, c) => s + c.contentTarget, 0);
  const newReviews = clients.reduce((s, c) => s + c.newReviews, 0);
  const recovered = clients.reduce((s, c) => s + c.recovered, 0);
  const mrr = clients.reduce((s, c) => s + c.mrr, 0);
  const waClicks = clients.reduce((s, c) => s + c.waClicks, 0);
  const waChats = clients.reduce((s, c) => s + c.waChats, 0);
  const maxRecovered = Math.max(...clients.map((c) => c.recovered), 1);
  const bookingSummary = summarizeBookings(bookings);
  const unrepliedReviews = reviews.filter((r) => !r.replied).length;
  const attendedPatients = patients.filter((p) => p.status === "attended").length;

  const byVertical = verticals
    .map((v) => {
      const list = clients.filter((c) => c.vertical === v.id);
      return {
        pack: v,
        count: list.length,
        mrr: list.reduce((s, c) => s + c.mrr, 0),
        ala: list.reduce((s, c) => s + c.ala, 0),
        recovered: list.reduce((s, c) => s + c.recovered, 0),
        published: list.reduce((s, c) => s + c.contentPublished, 0),
        target: list.reduce((s, c) => s + c.contentTarget, 0),
      };
    })
    .filter((row) => row.count > 0)
    .sort((a, b) => b.recovered - a.recovered);
  const ranked = [...clients].sort((a, b) => b.recovered - a.recovered);
  const risk = clients.filter((c) => c.health !== "green");
  const topVertical = byVertical[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-brand">Periode 1–21 Desember 2026</p>
          <h2 className="mt-1 text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">Laporan portofolio</h2>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Angka diambil langsung dari tabel klien, konten, review, recall, dan booking di D1 — bukan estimasi manual.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill tone="outline" className="px-3 py-1.5">
            {clients.length} klien
          </Pill>
          <Pill tone="outline" className="px-3 py-1.5">
            {byVertical.length} vertical berjalan
          </Pill>
          <Pill tone="green" className="px-3 py-1.5">
            MRR {shortIDR(mrr)}
          </Pill>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Aksi lokal (ALA)" value={String(ala)} hint="konten, review, booking, recall" icon={TrendingUp} />
        <Stat label="Konten terbit" value={`${published}/${target}`} hint={`${pct(published, target)}% dari target`} icon={CalendarCheck} accent="sky" />
        <Stat label="Review baru" value={`+${newReviews}`} hint={`${unrepliedReviews} balasan menunggu`} icon={Star} accent="amber" />
        <Stat label="Nilai kembali" value={shortIDR(recovered)} hint={`${attendedPatients} pasien recall hadir`} icon={CircleDollarSign} accent="rose" />
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Dari minat ke kunjungan (portofolio)</h3>
              <p className="mt-0.5 text-[12.5px] text-muted">Klik WA → chat → booking tercatat → hadir, semua klien</p>
            </div>
            <Pill tone="outline">{bookingSummary.bySource.length} sumber booking</Pill>
          </div>
          <div className="mt-5">
            <Funnel
              stages={[
                { label: "Klik WA", value: waClicks, hint: "tautan wa.me" },
                { label: "Chat WA masuk", value: waChats, hint: `${pct(waChats, waClicks)}% dari klik` },
                { label: "Booking tercatat", value: bookingSummary.total, hint: `${shortIDR(bookingSummary.value)} nilai` },
                { label: "Hadir", value: bookingSummary.attended, hint: `${pct(bookingSummary.attended, bookingSummary.total)}% dari booking` },
              ]}
            />
          </div>
          <p className="mt-4 rounded-[12px] bg-[#f7f9f7] px-3.5 py-3 text-[11.5px] leading-relaxed text-muted">
            Booking tercatat berasal dari buku booking, mencakup semua sumber termasuk walk-in, telepon, dan recall — bukan hanya klik WA.
          </p>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Sumber booking semua klien</h3>
              <p className="mt-0.5 text-[12.5px] text-muted">
                {bookingSummary.total} booking aktif · {shortIDR(bookingSummary.value)} nilai · {bookingSummary.attended} hadir
              </p>
            </div>
            <Link to="/dashboard/clients" className="shrink-0 text-[12.5px] font-semibold text-brand hover:underline">
              Per klien
            </Link>
          </div>
          <div className="mt-4">
            <SourceBreakdown rows={bookings} />
          </div>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-[#eef1ee] px-5 py-4 sm:px-6">
          <h3 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Kontribusi per vertical pack</h3>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {byVertical.length} pack berjalan · kontributor terbesar: {topVertical ? `${topVertical.pack.label} (${shortIDR(topVertical.recovered)} kembali)` : "—"}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#eef1ee] bg-[#f9faf9] text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                <th className="px-5 py-3 sm:px-6">Vertical pack</th>
                <th className="px-4 py-3 text-right">Klien</th>
                <th className="px-4 py-3 text-right">MRR</th>
                <th className="px-4 py-3 text-right">ALA</th>
                <th className="px-4 py-3">Konten</th>
                <th className="px-5 py-3 text-right sm:px-6">Nilai kembali</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1ee]">
              {byVertical.map((row) => (
                <tr key={row.pack.id}>
                  <td className="px-5 py-3.5 sm:px-6">
                    <span className="inline-flex items-center gap-2 font-semibold text-ink">
                      <span className="h-2 w-2 rounded-full" style={{ background: row.pack.tone }} />
                      {row.pack.label}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] text-muted">{row.pack.badge}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#4b5b56]">{row.count}</td>
                  <td className="px-4 py-3.5 text-right font-medium text-ink">{shortIDR(row.mrr)}</td>
                  <td className="px-4 py-3.5 text-right text-[#4b5b56]">{row.ala}</td>
                  <td className="px-4 py-3.5">
                    <div className="w-[120px]">
                      <div className="mb-1 flex justify-between text-[11.5px] text-muted">
                        <span>
                          {row.published}/{row.target}
                        </span>
                        <span>{pct(row.published, row.target)}%</span>
                      </div>
                      <ProgressBar value={pct(row.published, row.target)} tone={row.pack.tone} />
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-ink sm:px-6">{shortIDR(row.recovered)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-[#eef1ee] px-5 py-4 sm:px-6">
          <h3 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Peringkat klien berdasarkan nilai kembali</h3>
          <p className="mt-0.5 text-[12.5px] text-muted">Recovered revenue dari recall + performa konten &amp; review</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#eef1ee] bg-[#f9faf9] text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                <th className="px-5 py-3 sm:px-6">Klien</th>
                <th className="px-4 py-3">Vertical</th>
                <th className="px-4 py-3">Paket</th>
                <th className="px-4 py-3 text-right">ALA</th>
                <th className="px-4 py-3 text-right">Konten</th>
                <th className="px-4 py-3 text-right">Review</th>
                <th className="px-4 py-3">Nilai kembali</th>
                <th className="px-5 py-3 text-right sm:px-6">Booking recall</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1ee]">
              {ranked.map((c) => (
                <tr key={c.id} className="hover:bg-[#fafbfa]">
                  <td className="px-5 py-3.5 sm:px-6">
                    <Link to={`/dashboard/clients/${c.id}`} className="flex items-center gap-2.5">
                      <Avatar label={initials(c.name)} tone={c.tone} size={28} />
                      <span className="font-semibold text-ink">{c.name}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 text-[#4b5b56]">{verticalLabel(verticals, c.vertical)}</td>
                  <td className="px-4 py-3.5 text-[#4b5b56]">{c.tier}</td>
                  <td className="px-4 py-3.5 text-right font-medium text-ink">{c.ala}</td>
                  <td className="px-4 py-3.5 text-right text-[#4b5b56]">
                    {c.contentPublished}/{c.contentTarget}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#4b5b56]">
                    +{c.newReviews} · {c.rating.toFixed(1)}★
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-[100px]">
                        <ProgressBar value={(c.recovered / maxRecovered) * 100} tone={c.tone} />
                      </div>
                      <span className="w-[74px] text-right font-medium text-ink">{shortIDR(c.recovered)}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right text-[#4b5b56] sm:px-6">{c.recallDue > 0 ? `${c.recallBooked}/${c.recallDue}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="card p-5 sm:p-6">
          <h3 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Catatan untuk dibaca pemilik</h3>
          <div className="mt-3 space-y-3 text-[13.5px] leading-relaxed text-[#33433f]">
            <p>
              <strong className="font-semibold text-ink">Mesin pertumbuhan terbesar:</strong>{" "}
              {topVertical
                ? `${topVertical.pack.label} menyumbang ${shortIDR(topVertical.recovered)} nilai kembali dari ${topVertical.count} klien.`
                : "Belum ada data."}{" "}
              Recall tetap jadi bobot terbesar (25%) di audit dan laporan karena paling langsung terlihat rupiahnya.
            </p>
            <p>
              <strong className="font-semibold text-ink">Pipeline:</strong> {content.filter((c) => c.status === "scheduled").length} konten sudah terjadwal siap
              terbit dan {content.filter((c) => c.status === "approval").length} konten menunggu keputusan klien. Balasan review yang belum disetujui:{" "}
              {unrepliedReviews}.
            </p>
            <p>
              <strong className="font-semibold text-ink">Sumber booking:</strong> {bookingSummary.bySource
                .slice(0, 3)
                .map((s) => `${s.label} ${s.count}`)
                .join(", ")}{" "}
              dari {bookingSummary.total} booking aktif. Booking walk-in, telepon, dan DM ikut tercatat selama diinput di menu Booking.
            </p>
            <p>
              <strong className="font-semibold text-ink">Yang perlu ditindaklanjuti:</strong>{" "}
              {risk.length > 0
                ? risk.map((c) => `${c.name} (${c.health === "red" ? "risiko churn" : "perlu perhatian"})`).join(", ") +
                  ". Cek catatan di halaman klien sebelum laporan dikirim."
                : "Semua klien berstatus sehat."}
            </p>
          </div>
        </div>

        <div className="rounded-[20px] bg-ink p-5 text-[#dbe8e3] sm:p-6">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#8fb6a9]">Definisi angka</p>
          <ul className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed">
            {[
              ["ALA", "konten terbit + review baru + booking baru + booking recall."],
              ["Booking tercatat", "booking di buku booking (semua sumber), tanpa yang dibatalkan; hadir = kunjungan terealisasi."],
              ["Klik WA", "klik tautan wa.me — sinyal minat, bukan booking."],
              ["Nilai kembali", "estimasi tarif perawatan × pasien recall yang booking/hadir."],
              ["MRR", "total retainer bulanan klien aktif; Lighthouse dihitung Rp 0."],
            ].map(([k, v]) => (
              <li key={k} className="flex items-start gap-2">
                <span className="mt-0.5 text-[#cdeadd]">✓</span>
                <span>
                  <strong className="font-semibold text-white">{k}</strong> — {v}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11.5px] leading-relaxed text-[#8fa9a0]">
            Semua angka bisa ditelusuri ke barisnya di database: tabel clients, content_items, reviews, recall_patients, bookings.
          </p>
        </div>
      </section>
    </div>
  );
}
