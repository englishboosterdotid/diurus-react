import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Check, CircleCheck, Hash, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { apiPost } from "../../lib/api";
import { usePortal } from "../../lib/data";
import { dayMonth, parseChannels, weekdayID } from "../../lib/format";
import { useVerticals } from "../../lib/useVerticals";
import { getVertical } from "../../lib/verticals";
import { EmptyState, Pill } from "../../components/ui";

export function PortalApprovalsPage() {
  const { data, reload, notify } = usePortal();
  const { verticals } = useVerticals();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  if (!data) return null;

  const { user, client, content } = data;
  const preview = user.role === "ops";
  const href = (path: string) => (preview ? `${path}?client=${client.id}` : path);
  const pack = getVertical(verticals, client.vertical);
  const approvals = content.filter((c) => c.status === "approval").sort((a, b) => a.date.localeCompare(b.date));
  const scheduled = content.filter((c) => c.status === "scheduled").sort((a, b) => a.date.localeCompare(b.date));

  async function act(id: string, action: "approve" | "reject") {
    setBusyId(id);
    try {
      const res = action === "approve"
        ? await apiPost<{ message: string }>(`/api/portal/approvals/${id}/approve`)
        : await apiPost<{ message: string }>(`/api/portal/approvals/${id}/reject`, { note: notes[id] ?? "" });
      notify(res.message);
      if (action === "reject") setNotes((n) => ({ ...n, [id]: "" }));
      await reload();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal memproses konten.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">Approval konten</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Baca caption, lalu setujui atau minta revisi. Konten yang disetujui otomatis masuk jadwal terbit. Tidak perlu paham istilah teknis — cukup putuskan
            apakah ini cocok untuk {client.name}.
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
          text="Semua konten bulan ini sudah Anda putuskan. Tim Diurus akan mengirim konten berikutnya lewat portal ini dan WhatsApp."
          action={
            <Link to={href("/portal/content")} className="btn btn-dark btn-sm">
              Lihat semua konten
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {approvals.map((item) => {
            const channels = parseChannels(item.channels);
            const busy = busyId === item.id;
            return (
              <article key={item.id} className="card overflow-hidden">
                <div className="border-b border-[#eef1ee] px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone="amber">Butuh persetujuan Anda</Pill>
                    <Pill tone="outline">{item.format}</Pill>
                    <Pill tone="outline">{item.pillar}</Pill>
                    {item.rawVideo === 1 && <Pill tone="blue">Raw video</Pill>}
                    {item.compliance === "disclaimer" && <Pill tone="purple">Disclaimer</Pill>}
                  </div>
                  <h2 className="mt-3 text-[19px] font-bold leading-snug tracking-[-0.025em] text-ink sm:text-[21px]">{item.title}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      {weekdayID(item.date)}, {dayMonth(item.date)} 2026
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Hash size={14} />
                      {channels.join(" · ")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles size={14} />
                      {pack.label}
                    </span>
                  </div>
                </div>

                <div className="grid gap-5 px-5 py-5 sm:px-6 lg:grid-cols-[1fr_290px]">
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">Caption siap terbit</p>
                    <div className="mt-2.5 whitespace-pre-line rounded-[16px] border border-[#eef1ee] bg-[#f9faf9] p-4 text-[13.5px] leading-relaxed text-[#26332f]">
                      {item.caption}
                    </div>
                    <p className="mt-3 flex items-start gap-2 rounded-[12px] bg-[#f7f9f7] px-3.5 py-2.5 text-[12px] leading-relaxed text-muted">
                      <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand" />
                      <span>
                        {item.compliance === "disclaimer"
                          ? "Konten memuat klaim hasil/testimoni. Disclaimer dan izin sudah dipasang sesuai aturan iklan kesehatan."
                          : "Lolos cek kepatuhan: tidak ada klaim medis berlebihan atau janji hasil."}{" "}
                        Disclaimer pack {pack.label}: <span className="italic">{pack.disclaimer}</span>
                      </span>
                    </p>
                  </div>

                  <div className="space-y-3">
                    <button type="button" disabled={busy} onClick={() => void act(item.id, "approve")} className="btn btn-brand w-full">
                      <CircleCheck size={16} />
                      Setujui &amp; jadwalkan terbit
                    </button>

                    <div className="rounded-[16px] border border-[#eef1ee] bg-[#f9faf9] p-3.5">
                      <label htmlFor={`note-${item.id}`} className="block text-[12px] font-semibold text-ink">
                        Minta revisi
                      </label>
                      <textarea
                        id={`note-${item.id}`}
                        rows={3}
                        value={notes[item.id] ?? ""}
                        onChange={(e) => setNotes((n) => ({ ...n, [item.id]: e.target.value }))}
                        className="field mt-2 text-[12.5px]"
                        placeholder="Contoh: ganti harga promo, hapus nama dokter, atau tambah jam praktik."
                      />
                      <button type="button" disabled={busy} onClick={() => void act(item.id, "reject")} className="btn btn-light btn-sm mt-2.5 w-full">
                        <RotateCcw size={14} />
                        Kirim catatan revisi
                      </button>
                    </div>

                    <p className="px-1 text-[11.5px] leading-relaxed text-muted">
                      Revisi dikerjakan tim Diurus di hari kerja berikutnya, lalu konten dikirim ulang ke portal ini.
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {scheduled.length > 0 && (
        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Sudah disetujui &amp; masuk jadwal</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">{scheduled.length} konten terjadwal siap terbit</p>
            </div>
            <Link to={href("/portal/content")} className="shrink-0 text-[12.5px] font-semibold text-brand hover:underline">
              Semua konten
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-[#eef1ee]">
            {scheduled.slice(0, 8).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold text-ink">{item.title}</p>
                  <p className="mt-0.5 truncate text-[12px] text-muted">
                    {item.format} · {parseChannels(item.channels).join(", ")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="hidden text-[12.5px] font-medium text-muted sm:inline">{dayMonth(item.date)}</span>
                  <Pill tone="purple">Terjadwal</Pill>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
