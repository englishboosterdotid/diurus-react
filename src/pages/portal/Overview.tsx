import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, CalendarClock, MessageSquareText, SquareCheck, Star, TrendingUp, Wallet } from "lucide-react";
import { Avatar, Pill, ProgressBar, Stat, Stars } from "../../components/ui";
import { usePortal } from "../../lib/data";
import { dayMonth, initials, parseChannels, pct, rupiah, shortIDR } from "../../lib/format";
import { CONTENT_STATUS_TONE, PORTAL_STATUS_TEXT, RECALL_STATUS_LABEL, RECALL_STATUS_TONE } from "../../lib/tone";
import { useVerticals } from "../../lib/useVerticals";
import { getVertical } from "../../lib/verticals";

export function PortalOverviewPage() {
  const { data } = usePortal();
  const { verticals } = useVerticals();
  if (!data) return null;

  const { user, client, content, reviews, patients } = data;
  const preview = user.role === "ops";
  const href = (path: string) => (preview ? `${path}?client=${client.id}` : path);
  const pack = getVertical(verticals, client.vertical);
  const pending = content.filter((c) => c.status === "approval").sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = content
    .filter((c) => c.status === "scheduled" || c.status === "approval")
    .sort((a, b) => a.date.localeCompare(b.date));
  const myReviews = [...reviews].sort((a, b) => b.date.localeCompare(a.date));
  const unreplied = myReviews.filter((r) => !r.replied).length;
  const hasRecall = client.recallDue > 0;
  const firstName = client.contactName.split(" ").slice(0, 2).join(" ");

  return (
    <div className="space-y-6">
      <section className="card overflow-hidden">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <Avatar label={initials(client.name)} tone={client.tone} size={52} />
            <div>
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-brand">Portal klien Diurus</p>
              <h1 className="mt-1 text-[24px] font-bold leading-tight tracking-[-0.03em] text-ink sm:text-[28px]">Halo, {firstName}</h1>
              <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed text-muted">
                Ini ringkasan {client.name} bulan ini. Semua yang Diurus kerjakan untuk {pack.label.toLowerCase()} Anda ada di sini — tanpa perlu buka banyak
                aplikasi.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Pill tone="green">{client.tier === "Pilot" ? "Pilot 30 hari" : `Paket ${client.tier}`}</Pill>
                <Pill tone="outline">Klien sejak {dayMonth(client.since)}</Pill>
                <Pill tone={client.health === "green" ? "green" : "amber"}>{client.health === "green" ? "Sehat" : "Perlu perhatian"}</Pill>
              </div>
            </div>
          </div>
          <div className="shrink-0 sm:text-right">
            <p className="text-[12px] text-muted">Nilai booking recall kembali</p>
            <p className="mt-1 text-[30px] font-bold leading-none tracking-[-0.03em] text-ink">{shortIDR(client.recovered)}</p>
            <Link to={href("/portal/report")} className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand hover:underline">
              Lihat laporan bulanan
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {pack.group === "diminta" && (
        <div className="rounded-[18px] border border-[#f0dfb9] bg-[#fbf6e9] px-4 py-3.5 text-[12.5px] leading-relaxed text-[#7a5a1d]">
          <span className="font-semibold text-ink">Catatan vertical {pack.label}:</span> {pack.note ?? pack.complianceNote}
        </div>
      )}

      {pending.length > 0 && (
        <section className="flex flex-col gap-4 rounded-[22px] border border-[#f0dfb9] bg-[#fbf6e9] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#f6e5bd] text-[#8a5c10]">
              <SquareCheck size={19} />
            </span>
            <div>
              <p className="text-[15px] font-bold tracking-[-0.01em] text-ink">{pending.length} konten menunggu persetujuan Anda</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-[#7a5a1d]">
                Cukup buka dari HP, baca caption, lalu setujui atau minta revisi. Konten yang disetujui langsung masuk jadwal terbit.
              </p>
            </div>
          </div>
          <Link to={href("/portal/approvals")} className="btn btn-dark btn-sm shrink-0 justify-center">
            Review sekarang
            <ArrowRight size={15} />
          </Link>
        </section>
      )}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Aksi lokal selesai" value={String(client.ala)} hint="konten, review, booking, recall" icon={TrendingUp} />
        <Stat label="Konten terbit" value={`${client.contentPublished}/${client.contentTarget}`} hint="target bulan ini" icon={CalendarClock} accent="sky" />
        <Stat label="Review baru" value={`+${client.newReviews}`} hint={`rating ${client.rating.toFixed(1)} ★`} icon={Star} accent="amber" />
        <Stat label="Booking recall" value={String(client.recallBooked)} hint={hasRecall ? `${client.recallAttended} sudah hadir` : "tidak termasuk paket"} icon={Wallet} accent="rose" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Jadwal konten terdekat</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">Konten yang sudah terjadwal dan yang menunggu persetujuan</p>
            </div>
            <Link to={href("/portal/content")} className="shrink-0 text-[12.5px] font-semibold text-brand hover:underline">
              Semua konten
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <p className="mt-5 rounded-xl bg-[#f7f9f7] p-4 text-[13px] text-muted">Belum ada konten terjadwal. Tim Diurus sedang menyiapkan konten berikutnya.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#eef1ee]">
              {upcoming.slice(0, 5).map((item) => {
                const [day, mon] = dayMonth(item.date).split(" ");
                return (
                  <li key={item.id} className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-[12px] border border-[#e3e8e3] bg-[#f7f9f7]">
                      <span className="text-[15px] font-bold leading-none text-ink">{day}</span>
                      <span className="mt-0.5 text-[10px] font-semibold uppercase text-muted">{mon}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold text-ink">{item.title}</p>
                      <p className="mt-1 truncate text-[12px] text-muted">
                        {item.format} · {parseChannels(item.channels).join(", ")}
                      </p>
                    </div>
                    <Pill tone={CONTENT_STATUS_TONE[item.status] ?? "neutral"}>{PORTAL_STATUS_TEXT[item.status] ?? item.status}</Pill>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-5 rounded-[16px] bg-[#f7f9f7] p-4">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-semibold text-ink">Progres target konten bulan ini</span>
              <span className="text-muted">
                {client.contentPublished} dari {client.contentTarget} konten
              </span>
            </div>
            <div className="mt-2.5">
              <ProgressBar value={pct(client.contentPublished, client.contentTarget)} tone={client.tone} />
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Review terbaru</h2>
              <Link to={href("/portal/reviews")} className="shrink-0 text-[12.5px] font-semibold text-brand hover:underline">
                Kelola review
              </Link>
            </div>

            {myReviews.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[#f7f9f7] p-4 text-[13px] text-muted">Belum ada review baru di Google Business bulan ini.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {myReviews.slice(0, 3).map((r) => (
                  <li key={r.id} className="rounded-[14px] border border-[#eef1ee] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-ink">{r.author}</span>
                      <Stars rating={r.rating} />
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted">{r.text}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[11.5px] text-muted">{dayMonth(r.date)}</span>
                      <Pill tone={r.replied ? "green" : "amber"}>{r.replied ? "Sudah dibalas" : "Belum dibalas"}</Pill>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {unreplied > 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#fbf6e9] px-3.5 py-3 text-[12.5px] text-[#7a5a1d]">
                <MessageSquareText size={15} />
                <span>{unreplied} review sudah disiapkan balasannya. Tinggal Anda cek dan setujui.</span>
              </div>
            )}
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Recall {pack.customerNoun}</h2>
              <Link to={href("/portal/recall")} className="shrink-0 text-[12.5px] font-semibold text-brand hover:underline">
                Detail
              </Link>
            </div>

            {!hasRecall ? (
              <p className="mt-4 rounded-xl bg-[#f7f9f7] p-4 text-[13px] leading-relaxed text-muted">
                Paket {client.tier} Anda belum termasuk recall otomatis. Upgrade ke Growth untuk menghubungi lagi {pack.customerNoun} lama dan mengisi jadwal kosong.
              </p>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[
                    { label: "Jatuh tempo", value: client.recallDue },
                    { label: "Booking", value: client.recallBooked },
                    { label: "Hadir", value: client.recallAttended },
                  ].map((s) => (
                    <div key={s.label} className="rounded-[14px] bg-[#f7f9f7] p-3.5">
                      <p className="text-[11.5px] font-medium text-muted">{s.label}</p>
                      <p className="mt-1 text-[22px] font-bold leading-none tracking-[-0.03em] text-ink">{s.value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3.5 text-[12.5px] leading-relaxed text-muted">
                  {client.recallBooked} dari {client.recallDue} {pack.customerNoun} jatuh tempo sudah booking ulang ({pct(client.recallBooked, client.recallDue)}%).
                  Estimasi nilai kembali <span className="font-semibold text-ink">{rupiah(client.recovered)}</span>.
                </p>
                {patients.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {patients
                      .filter((p) => p.status === "due" || p.status === "booked")
                      .slice(0, 3)
                      .map((p) => (
                        <li key={p.id} className="flex items-center justify-between gap-3 rounded-[12px] border border-[#eef1ee] px-3.5 py-2.5">
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-ink">{p.name}</p>
                            <p className="text-[11.5px] text-muted">
                              {p.treatment} · jatuh tempo {dayMonth(p.dueDate)}
                            </p>
                          </div>
                          <Pill tone={RECALL_STATUS_TONE[p.status] ?? "neutral"}>{RECALL_STATUS_LABEL[p.status] ?? p.status}</Pill>
                        </li>
                      ))}
                  </ul>
                )}
              </>
            )}
          </section>

          <Link
            to={href("/portal/bookings")}
            className="flex items-center justify-between gap-3 rounded-[18px] border border-[#e3e8e3] bg-white p-4 text-[13px] font-semibold text-ink hover:border-brand"
          >
            <span className="inline-flex items-center gap-2">
              <CalendarCheck size={16} className="text-brand" />
              Catat booking dari telepon, DM, atau walk-in
            </span>
            <ArrowRight size={15} className="text-muted" />
          </Link>
        </div>
      </div>
    </div>
  );
}
