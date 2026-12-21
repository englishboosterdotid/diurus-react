import { Link } from "react-router-dom";
import { ArrowRight, Building, CalendarCheck, Check, CircleDollarSign, TrendingUp, UserPlus } from "lucide-react";
import { apiPost } from "../../lib/api";
import { useOps } from "../../lib/data";
import { dayMonth, initials, pct, shortIDR } from "../../lib/format";
import { LEAD_STATUSES } from "../../lib/tone";
import { useVerticals } from "../../lib/useVerticals";
import { verticalLabel } from "../../lib/verticals";
import { Avatar, HealthBadge, Pill, ProgressBar, Stat } from "../../components/ui";
import type { Lead } from "../../lib/types";

export function OpsOverviewPage() {
  const { data, reload, notify } = useOps();
  const { verticals } = useVerticals();
  if (!data) return null;

  const { clients, content, tasks, leads, bookings } = data;
  const mrr = clients.reduce((s, c) => s + c.mrr, 0);
  const ala = clients.reduce((s, c) => s + c.ala, 0);
  const attention = clients.filter((c) => c.health !== "green");
  const openTasks = tasks.filter((t) => !t.done);
  const activeBookings = bookings.filter((b) => b.status !== "cancelled").length;
  const portfolio = [...clients].sort((a, b) => b.recovered - a.recovered).slice(0, 8);

  async function toggleTask(id: string) {
    try {
      const res = await apiPost<{ message: string }>(`/api/ops/tasks/${id}/toggle`);
      notify(res.message);
      await reload();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal mengubah tugas.", "error");
    }
  }

  async function changeLeadStatus(id: string, status: string) {
    try {
      const res = await apiPost<{ message: string }>(`/api/ops/leads/${id}/status`, { status });
      notify(res.message);
      await reload();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal mengubah status lead.", "error");
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Klien aktif" value={String(clients.length)} hint={`${clients.filter((c) => c.stage === "Active").length} retainer · ${clients.filter((c) => c.stage === "Founding").length} founding`} icon={Building} />
        <Stat label="MRR" value={shortIDR(mrr)} hint="Lighthouse dihitung Rp 0" icon={CircleDollarSign} accent="sky" />
        <Stat label="Aksi lokal (ALA)" value={String(ala)} hint={`${activeBookings} booking tercatat di buku`} icon={TrendingUp} accent="amber" />
        <Stat label="Konten menunggu approval" value={String(content.filter((c) => c.status === "approval").length)} hint={`${openTasks.length} tugas terbuka`} icon={CalendarCheck} accent="rose" />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Klien butuh perhatian</h2>
                <p className="mt-0.5 text-[12.5px] text-muted">Status kesehatan bukan hijau — cek catatannya sebelum laporan dikirim</p>
              </div>
              <Link to="/dashboard/clients" className="shrink-0 text-[12.5px] font-semibold text-brand hover:underline">
                Semua klien
              </Link>
            </div>
            {attention.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[#f7f9f7] p-4 text-[13px] text-muted">Semua klien berstatus sehat.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {attention.map((c) => (
                  <li key={c.id} className="flex items-start gap-3 rounded-[14px] border border-[#eef1ee] p-3.5">
                    <Avatar label={initials(c.name)} tone={c.tone} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link to={`/dashboard/clients/${c.id}`} className="text-[13.5px] font-semibold text-ink hover:underline">
                          {c.name}
                        </Link>
                        <HealthBadge health={c.health} />
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-muted">{c.note}</p>
                    </div>
                    <Link to={`/dashboard/clients/${c.id}`} className="btn btn-light btn-sm shrink-0">
                      Buka
                      <ArrowRight size={13} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-[#eef1ee] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Portofolio klien</h2>
                <p className="mt-0.5 text-[12.5px] text-muted">Diurut dari nilai booking kembali terbesar</p>
              </div>
              <Link to="/dashboard/reports" className="shrink-0 text-[12.5px] font-semibold text-brand hover:underline">
                Laporan lengkap
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#eef1ee] bg-[#f9faf9] text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                    <th className="px-5 py-3 sm:px-6">Klien</th>
                    <th className="px-4 py-3">Vertical</th>
                    <th className="px-4 py-3">Konten</th>
                    <th className="px-4 py-3 text-right">ALA</th>
                    <th className="px-5 py-3 text-right sm:px-6">Nilai kembali</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef1ee]">
                  {portfolio.map((c) => (
                    <tr key={c.id} className="hover:bg-[#fafbfa]">
                      <td className="px-5 py-3 sm:px-6">
                        <Link to={`/dashboard/clients/${c.id}`} className="flex items-center gap-2.5">
                          <Avatar label={initials(c.name)} tone={c.tone} size={28} />
                          <span>
                            <span className="block font-semibold text-ink">{c.name}</span>
                            <span className="block text-[11.5px] text-muted">{c.city} · {c.tier}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-[#4b5b56]">{verticalLabel(verticals, c.vertical)}</td>
                      <td className="px-4 py-3">
                        <div className="w-[100px]">
                          <div className="mb-1 flex justify-between text-[11px] text-muted">
                            <span>{c.contentPublished}/{c.contentTarget}</span>
                            <span>{pct(c.contentPublished, c.contentTarget)}%</span>
                          </div>
                          <ProgressBar value={pct(c.contentPublished, c.contentTarget)} tone={c.tone} />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-[#4b5b56]">{c.ala}</td>
                      <td className="px-5 py-3 text-right font-semibold text-ink sm:px-6">{shortIDR(c.recovered)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Tugas hari ini</h2>
                <p className="mt-0.5 text-[12.5px] text-muted">{openTasks.length} tugas terbuka</p>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5">
              {tasks.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => void toggleTask(t.id)}
                    className="flex w-full items-start gap-3 rounded-[12px] px-2 py-2 text-left hover:bg-[#f7f9f7]"
                  >
                    <span
                      className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border ${
                        t.done ? "border-brand bg-brand text-white" : "border-[#c9d1cc] bg-white text-transparent hover:border-brand"
                      }`}
                    >
                      <Check size={12} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[13px] leading-snug ${t.done ? "text-muted line-through" : "font-medium text-ink"}`}>{t.label}</span>
                      <span className="mt-0.5 block text-[11.5px] text-muted">
                        Jatuh tempo {dayMonth(t.due)}
                        {t.priority === "high" ? " · prioritas tinggi" : ""}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Lead dari audit gratis</h2>
                <p className="mt-0.5 text-[12.5px] text-muted">{leads.length} prospek masuk</p>
              </div>
              <UserPlus size={17} className="text-brand" />
            </div>
            <ul className="mt-4 space-y-3">
              {leads.map((l: Lead) => (
                <li key={l.id} className="rounded-[14px] border border-[#eef1ee] p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-ink">{l.clinic}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted">
                        {verticalLabel(verticals, l.vertical)} · {l.city} · {dayMonth(l.date)}
                      </p>
                    </div>
                    <Pill tone={l.score >= 60 ? "green" : l.score >= 40 ? "amber" : "red"}>Skor {l.score}</Pill>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <span className="text-[12px] text-muted">
                      Potensi bocor <span className="font-semibold text-ink">{shortIDR(l.leak)}</span>
                    </span>
                    <select
                      value={l.status}
                      onChange={(e) => void changeLeadStatus(l.id, e.target.value)}
                      className="field h-9 w-auto py-1.5 text-[12px]"
                      aria-label={`Status lead ${l.clinic}`}
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  {l.contactWa && <p className="mt-2 text-[11.5px] text-muted">WA: {l.contactWa}</p>}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
              Status lead: {LEAD_STATUSES.join(" → ")}. Lead baru masuk otomatis dari halaman <code className="text-ink">/audit</code>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
