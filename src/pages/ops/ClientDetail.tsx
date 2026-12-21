import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarCheck, CircleDollarSign, Eye, Star, TrendingUp } from "lucide-react";
import { apiPost } from "../../lib/api";
import { useOps } from "../../lib/data";
import { summarizeBookings } from "../../lib/bookings";
import { dayMonth, initials, pct, rupiah, shortIDR } from "../../lib/format";
import { CONTENT_STATUS_TONE, RECALL_STATUS_LABEL, RECALL_STATUS_TONE, STATUS_LABEL } from "../../lib/tone";
import { useVerticals } from "../../lib/useVerticals";
import { getVertical, verticalLabel } from "../../lib/verticals";
import { Avatar, EmptyState, Flash, Funnel, HealthBadge, Pill, ProgressBar, Stat } from "../../components/ui";
import { BookingForm, BookingTable, SourceBreakdown, type BookingPayload } from "../../components/Booking";
import type { Client } from "../../lib/types";

function StagePill({ stage }: { stage: string }) {
  if (stage === "Founding") return <Pill tone="amber">Founding Clinic</Pill>;
  if (stage === "Lighthouse") return <Pill tone="purple">Lighthouse Pilot</Pill>;
  if (stage === "Pilot") return <Pill tone="blue">Pilot 30 hari</Pill>;
  return <Pill tone="outline">Retainer aktif</Pill>;
}

export function OpsClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, reload, notify, flash, flashTone, clearFlash } = useOps();
  const { verticals } = useVerticals();
  const [busyBooking, setBusyBooking] = useState(false);
  const [busyStatusId, setBusyStatusId] = useState<string | null>(null);
  if (!data) return null;

  const client: Client | undefined = data.clients.find((c) => c.id === id);
  if (!client) {
    return (
      <EmptyState
        icon={CalendarCheck}
        title="Klien tidak ditemukan"
        text="Klien dengan ID tersebut tidak ada di database."
        action={
          <Link to="/dashboard/clients" className="btn btn-dark btn-sm">
            Semua klien
          </Link>
        }
      />
    );
  }

  const pack = getVertical(verticals, client.vertical);
  const items = data.content.filter((c) => c.clientId === client.id).sort((a, b) => b.date.localeCompare(a.date));
  const tasks = data.tasks.filter((t) => t.clientId === client.id);
  const patients = data.patients.filter((p) => p.clientId === client.id);
  const bookings = data.bookings.filter((b) => b.clientId === client.id);
  const bookingSummary = summarizeBookings(bookings);
  const pendingCount = items.filter((i) => i.status === "approval").length;
  const hasRecall = client.recallDue > 0;

  async function createBooking(payload: BookingPayload): Promise<boolean> {
    setBusyBooking(true);
    try {
      const res = await apiPost<{ message: string }>("/api/ops/bookings", { clientId: client!.id, ...payload });
      notify(res.message);
      await reload();
      return true;
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal mencatat booking.", "error");
      return false;
    } finally {
      setBusyBooking(false);
    }
  }

  async function changeBookingStatus(bookingId: string, status: "attended" | "cancelled") {
    setBusyStatusId(bookingId);
    try {
      const res = await apiPost<{ message: string }>(`/api/ops/bookings/${bookingId}/status`, { status });
      notify(res.message);
      await reload();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal mengubah booking.", "error");
    } finally {
      setBusyStatusId(null);
    }
  }

  async function toggleTask(taskId: string) {
    try {
      const res = await apiPost<{ message: string }>(`/api/ops/tasks/${taskId}/toggle`);
      notify(res.message);
      await reload();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal mengubah tugas.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <Link to="/dashboard/clients" className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-ink">
        <ArrowLeft size={14} />
        Semua klien
      </Link>

      {flash && (
        <Flash tone={flashTone} onClose={clearFlash}>
          {flash}
        </Flash>
      )}

      <section className="card p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <Avatar label={initials(client.name)} tone={client.tone} size={54} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="outline">{verticalLabel(verticals, client.vertical)}</Pill>
                <Pill tone="outline">Paket {client.tier}</Pill>
                <StagePill stage={client.stage} />
                <HealthBadge health={client.health} />
              </div>
              <h1 className="mt-2.5 text-[24px] font-bold leading-tight tracking-[-0.03em] text-ink">{client.name}</h1>
              <p className="mt-1.5 max-w-[640px] text-[13px] leading-relaxed text-muted">{client.note}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to={`/portal?client=${client.id}`} className="btn btn-dark btn-sm">
              <Eye size={14} />
              Lihat portal klien
            </Link>
            {pendingCount > 0 && (
              <Link to="/dashboard/approvals" className="btn btn-light btn-sm">
                <CalendarCheck size={14} />
                {pendingCount} approval menunggu
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="MRR" value={shortIDR(client.mrr)} hint={`${client.branches} cabang · klien sejak ${dayMonth(client.since)}`} icon={CircleDollarSign} />
        <Stat label="Aksi lokal (ALA)" value={String(client.ala)} hint={`${client.contentPublished}/${client.contentTarget} konten terbit`} icon={TrendingUp} accent="sky" />
        <Stat label="Review baru" value={`+${client.newReviews}`} hint={`rating ${client.rating.toFixed(1)} ★`} icon={Star} accent="amber" />
        <Stat label="Nilai booking kembali" value={shortIDR(client.recovered)} hint={`${client.recallBooked} booking recall · ${client.recallAttended} hadir`} icon={CalendarCheck} accent="rose" />
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-[#eef1ee] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Booking tercatat</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              {bookingSummary.total} booking aktif · {bookingSummary.attended} hadir · {shortIDR(bookingSummary.value)} nilai · {bookingSummary.cancelled} batal
            </p>
          </div>
          <Pill tone="outline">WA · DM · Maps · telepon · walk-in · referral · recall</Pill>
        </div>
        <div className="grid gap-5 border-b border-[#eef1ee] p-5 sm:p-6 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">Catat booking baru</p>
            <div className="mt-3">
              <BookingForm onSubmit={createBooking} busy={busyBooking} />
            </div>
          </div>
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">Sumber booking</p>
            <div className="mt-3">
              <SourceBreakdown rows={bookings} />
            </div>
          </div>
        </div>
        <BookingTable rows={bookings} onStatus={(bid, status) => void changeBookingStatus(bid, status)} busyId={busyStatusId} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-[#eef1ee] px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Konten ({items.length})</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">Semua konten klien ini, terbaru di atas</p>
            </div>
          </div>
          {items.length === 0 ? (
            <p className="px-6 py-8 text-center text-[13px] text-muted">Belum ada konten untuk klien ini.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#eef1ee] bg-[#f9faf9] text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                    <th className="px-5 py-3 sm:px-6">Tanggal</th>
                    <th className="px-4 py-3">Judul</th>
                    <th className="px-5 py-3 sm:px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef1ee]">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="whitespace-nowrap px-5 py-3 text-muted sm:px-6">{dayMonth(item.date)}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">{item.title}</p>
                        <p className="mt-0.5 text-[11.5px] text-muted">
                          {item.pillar} · {item.format}
                          {item.rawVideo ? " · raw video" : ""}
                          {item.compliance === "disclaimer" ? " · disclaimer" : ""}
                        </p>
                        {item.feedback && <p className="mt-1 text-[11.5px] text-[#7a5a1d]">Catatan revisi: “{item.feedback}”</p>}
                      </td>
                      <td className="px-5 py-3 sm:px-6">
                        <Pill tone={CONTENT_STATUS_TONE[item.status] ?? "neutral"}>{STATUS_LABEL[item.status] ?? item.status}</Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Tugas terkait klien</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">{tasks.filter((t) => !t.done).length} tugas terbuka</p>
            {tasks.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[#f7f9f7] p-4 text-[13px] text-muted">Belum ada tugas khusus untuk klien ini.</p>
            ) : (
              <ul className="mt-3 space-y-1">
                {tasks.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => void toggleTask(t.id)} className="flex w-full items-start gap-3 rounded-[12px] px-2 py-2 text-left hover:bg-[#f7f9f7]">
                      <span
                        className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border text-[11px] ${
                          t.done ? "border-brand bg-brand text-white" : "border-[#c9d1cc] bg-white text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[13px] leading-snug ${t.done ? "text-muted line-through" : "font-medium text-ink"}`}>{t.label}</span>
                        <span className="mt-0.5 block text-[11.5px] text-muted">Jatuh tempo {dayMonth(t.due)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card overflow-hidden">
            <div className="border-b border-[#eef1ee] px-5 py-4 sm:px-6">
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Antrian recall {pack.customerNoun}</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">{patients.length} baris di database untuk klien ini</p>
            </div>
            {patients.length === 0 ? (
              <p className="px-6 py-8 text-center text-[13px] text-muted">Belum ada baris pasien recall untuk klien ini.</p>
            ) : (
              <ul className="divide-y divide-[#eef1ee]">
                {patients.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3 sm:px-6">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-ink">{p.name}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted">
                        {p.treatment} · jatuh tempo {dayMonth(p.dueDate)} · {rupiah(p.value)}
                      </p>
                    </div>
                    <Pill tone={RECALL_STATUS_TONE[p.status] ?? "neutral"}>{RECALL_STATUS_LABEL[p.status] ?? p.status}</Pill>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Recall &amp; funnel {pack.label}</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">Aturan recall, guardrail, dan corong recall klien ini</p>
          </div>
          <Pill tone="outline">{pack.badge}</Pill>
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1fr_1fr]">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Aturan recall</p>
            <ul className="mt-2.5 space-y-2">
              {pack.recallRules.map((r) => (
                <li key={r} className="rounded-[10px] bg-[#f7f9f7] px-3 py-2 text-[12.5px] text-[#26332f]">
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Corong recall</p>
            {hasRecall ? (
              <div className="mt-3">
                <Funnel
                  stages={[
                    { label: "Jatuh tempo", value: client.recallDue },
                    { label: "Dihubungi", value: client.recallContacted, hint: `${pct(client.recallContacted, client.recallDue)}%` },
                    { label: "Membalas", value: client.recallReplied, hint: `${pct(client.recallReplied, client.recallDue)}%` },
                    { label: "Booking", value: client.recallBooked, hint: `${pct(client.recallBooked, client.recallDue)}%` },
                    { label: "Hadir", value: client.recallAttended, hint: `${pct(client.recallAttended, client.recallDue)}%` },
                  ]}
                />
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-[#f7f9f7] p-4 text-[12.5px] leading-relaxed text-muted">
                Paket {client.tier} belum termasuk recall otomatis. Kandidat upgrade ke Growth.
              </p>
            )}
          </div>
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Guardrail iklan</p>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#33433f]">{pack.complianceNote}</p>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">Frasa diblokir: {pack.forbidden.join(", ")}.</p>
            <p className="mt-2 text-[12px] italic leading-relaxed text-muted">{pack.disclaimer}</p>
            {pack.note && (
              <p className="mt-3 rounded-[12px] border border-[#f0dfb9] bg-[#fbf6e9] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#7a5a1d]">{pack.note}</p>
            )}
          </div>
        </div>
        <div className="mt-5">
          <ProgressBar value={pct(client.contentPublished, client.contentTarget)} tone={client.tone} />
        </div>
      </section>
    </div>
  );
}
