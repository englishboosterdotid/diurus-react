import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CalendarDays, Check, ExternalLink, Hash, ShieldCheck } from "lucide-react";
import { apiPost } from "../../lib/api";
import { useOps } from "../../lib/data";
import { dayMonth, initials, parseChannels, weekdayID } from "../../lib/format";
import { useVerticals } from "../../lib/useVerticals";
import { verticalLabel } from "../../lib/verticals";
import { Avatar, EmptyState, Pill } from "../../components/ui";

export function OpsApprovalsPage() {
  const { data, reload, notify } = useOps();
  const { verticals } = useVerticals();
  const [busyId, setBusyId] = useState<string | null>(null);
  if (!data) return null;

  const { clients, content } = data;
  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const approvals = content.filter((c) => c.status === "approval").sort((a, b) => a.date.localeCompare(b.date));
  const scheduled = content.filter((c) => c.status === "scheduled").sort((a, b) => a.date.localeCompare(b.date));

  async function remind(id: string) {
    setBusyId(id);
    try {
      const res = await apiPost<{ message: string }>(`/api/ops/approvals/${id}/remind`);
      notify(res.message);
      await reload();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal mengirim pengingat.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">Antrian approval klien</h2>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Konten di bawah sudah lolos compliance check dan menunggu keputusan pemilik usaha di Portal Klien. Ingatkan lewat WhatsApp bila lebih dari 2 hari.
          </p>
        </div>
        <Pill tone={approvals.length ? "amber" : "green"} className="w-fit px-3 py-1.5">
          {approvals.length ? `${approvals.length} menunggu keputusan` : "Semua sudah diputuskan"}
        </Pill>
      </div>

      {approvals.length === 0 ? (
        <EmptyState
          icon={Check}
          title="Tidak ada konten yang menunggu"
          text="Semua konten sudah diputuskan klien. Kirim konten baru dari kanban produksi ke klien untuk memulai approval berikutnya."
          action={
            <Link to="/dashboard/content" className="btn btn-dark btn-sm">
              Buka kanban produksi
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {approvals.map((item) => {
            const client = clientMap.get(item.clientId);
            const channels = parseChannels(item.channels);
            return (
              <article key={item.id} className="card overflow-hidden">
                <div className="border-b border-[#eef1ee] px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link to={`/dashboard/clients/${item.clientId}`} className="flex items-center gap-2.5">
                      <Avatar label={initials(client?.name ?? "?")} tone={client?.tone ?? "#0f6b5c"} size={32} />
                      <span>
                        <span className="block text-[13px] font-semibold text-ink">{client?.name ?? "Klien"}</span>
                        <span className="block text-[11.5px] text-muted">
                          {client ? `${verticalLabel(verticals, client.vertical)} · ${client.contactName}` : ""}
                        </span>
                      </span>
                    </Link>
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone="amber">Butuh persetujuan</Pill>
                      <Pill tone="outline">{item.format}</Pill>
                      <Pill tone="outline">{item.pillar}</Pill>
                      {item.rawVideo === 1 && <Pill tone="blue">Raw video</Pill>}
                      {item.compliance === "disclaimer" && <Pill tone="purple">Disclaimer</Pill>}
                    </div>
                  </div>
                  <h3 className="mt-3 text-[19px] font-bold leading-snug tracking-[-0.025em] text-ink sm:text-[21px]">{item.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      {weekdayID(item.date)}, {dayMonth(item.date)} 2026
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Hash size={14} />
                      {channels.join(" · ")}
                    </span>
                  </div>
                </div>

                <div className="grid gap-5 px-5 py-5 sm:px-6 lg:grid-cols-[1fr_250px]">
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">Caption siap terbit</p>
                    <div className="mt-2.5 whitespace-pre-line rounded-[16px] border border-[#eef1ee] bg-[#f9faf9] p-4 text-[13.5px] leading-relaxed text-[#26332f]">
                      {item.caption}
                    </div>
                    <p className="mt-3 flex items-start gap-2 rounded-[12px] bg-[#f7f9f7] px-3.5 py-2.5 text-[12px] leading-relaxed text-muted">
                      <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand" />
                      {item.compliance === "disclaimer"
                        ? "Konten memuat klaim hasil/testimoni. Disclaimer dan izin sudah dipasang sesuai aturan iklan kesehatan."
                        : "Lolos cek kepatuhan: tidak ada klaim medis berlebihan atau janji hasil."}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <div className="rounded-[16px] bg-[#f7f9f7] p-4">
                      <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">Status klien</p>
                      <p className="mt-2 text-[13px] font-semibold text-ink">{item.reminded ? "Sudah diingatkan via WA" : "Belum diingatkan"}</p>
                      <p className="mt-1 text-[12px] leading-relaxed text-muted">
                        {item.reminded
                          ? "Pengingat terkirim. Konten tetap di antrian sampai klien memutuskan."
                          : "Kirim pengingat bila konten sudah menunggu lebih dari 2 hari."}
                      </p>
                    </div>
                    {item.reminded ? (
                      <button type="button" disabled className="btn btn-light btn-sm w-full cursor-default opacity-60">
                        <Check size={14} />
                        Sudah diingatkan
                      </button>
                    ) : (
                      <button type="button" disabled={busyId === item.id} onClick={() => void remind(item.id)} className="btn btn-light btn-sm w-full">
                        <Bell size={14} />
                        Ingatkan klien
                      </button>
                    )}
                    <Link to={`/portal/approvals?client=${item.clientId}`} className="btn btn-dark btn-sm w-full">
                      <ExternalLink size={14} />
                      Buka portal klien
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {scheduled.length > 0 && (
        <section className="card p-5 sm:p-6">
          <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Sudah disetujui &amp; masuk jadwal</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">{scheduled.length} konten terjadwal siap terbit</p>
          <ul className="mt-4 divide-y divide-[#eef1ee]">
            {scheduled.slice(0, 12).map((item) => {
              const client = clientMap.get(item.clientId);
              return (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar label={initials(client?.name ?? "?")} tone={client?.tone ?? "#0f6b5c"} size={28} />
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-ink">{item.title}</p>
                      <p className="mt-0.5 truncate text-[12px] text-muted">
                        {client?.name ?? "Klien"} · {item.format}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="hidden text-[12.5px] font-medium text-muted sm:inline">{dayMonth(item.date)}</span>
                    <Pill tone="purple">Terjadwal</Pill>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
