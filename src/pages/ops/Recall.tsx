import { CalendarCheck, CalendarClock, PhoneCall, UserCheck, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useOps } from "../../lib/data";
import { dayMonth, initials, pct, shortIDR } from "../../lib/format";
import { RECALL_STATUS_LABEL, RECALL_STATUS_TONE } from "../../lib/tone";
import { useVerticals } from "../../lib/useVerticals";
import { getVertical, verticalLabel } from "../../lib/verticals";
import { Avatar, Funnel, Pill, ProgressBar, Stat } from "../../components/ui";

export function OpsRecallPage() {
  const { data } = useOps();
  const { verticals } = useVerticals();
  if (!data) return null;

  const { clients, patients } = data;
  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const withRecall = clients.filter((c) => c.recallDue > 0);
  const totalDue = withRecall.reduce((s, c) => s + c.recallDue, 0);
  const totalContacted = withRecall.reduce((s, c) => s + c.recallContacted, 0);
  const totalReplied = withRecall.reduce((s, c) => s + c.recallReplied, 0);
  const totalBooked = withRecall.reduce((s, c) => s + c.recallBooked, 0);
  const totalAttended = withRecall.reduce((s, c) => s + c.recallAttended, 0);
  const sortedPatients = [...patients].sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">Recall engine</h2>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Aturan recall per vertical pack, corong due → contacted → replied → booked → attended, dan antrian pasien yang sedang berjalan. Recovered revenue
            dihitung dari kunjungan recall yang tercatat hadir.
          </p>
        </div>
        <Pill tone="outline" className="w-fit px-3 py-1.5">
          {withRecall.length} dari {clients.length} klien punya recall aktif
        </Pill>
      </div>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Jatuh tempo" value={String(totalDue)} hint={`${withRecall.length} klien dengan recall`} icon={CalendarClock} />
        <Stat label="Sudah dihubungi" value={String(totalContacted)} hint={`${pct(totalContacted, totalDue)}% dari due`} icon={PhoneCall} accent="sky" />
        <Stat label="Booking recall" value={String(totalBooked)} hint={`${pct(totalBooked, totalDue)}% booking rate`} icon={CalendarCheck} accent="amber" />
        <Stat label="Hadir" value={String(totalAttended)} hint={`${pct(totalAttended, totalBooked)}% dari booking`} icon={UserCheck} accent="rose" />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.1fr]">
        <section className="card p-5 sm:p-6">
          <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Corong recall portofolio</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">Agregat semua klien dengan recall aktif</p>
          <div className="mt-5">
            <Funnel
              stages={[
                { label: "Jatuh tempo", value: totalDue },
                { label: "Dihubungi", value: totalContacted, hint: `${pct(totalContacted, totalDue)}%` },
                { label: "Membalas", value: totalReplied, hint: `${pct(totalReplied, totalDue)}%` },
                { label: "Booking", value: totalBooked, hint: `${pct(totalBooked, totalDue)}%` },
                { label: "Hadir", value: totalAttended, hint: `${pct(totalAttended, totalDue)}%` },
              ]}
            />
          </div>
          <p className="mt-4 rounded-[12px] bg-[#f7f9f7] px-3.5 py-3 text-[11.5px] leading-relaxed text-muted">
            Target sehat: booking rate ≥ 8% dari pasien due, attended rate ≥ 70% dari booking. Klien Starter belum termasuk recall otomatis.
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Aturan recall per vertical pack</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">Dipakai untuk menghitung tanggal due otomatis dan menyusun pesan pengingat</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {verticals.map((v) => {
              const activeCount = clients.filter((c) => c.vertical === v.id && c.recallDue > 0).length;
              return (
                <div key={v.id} className="rounded-[14px] border border-[#eef1ee] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-2 text-[12.5px] font-semibold text-ink">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: v.tone }} />
                      <span className="truncate">{v.label.split(" / ")[0]}</span>
                    </span>
                    <Pill tone={activeCount ? "green" : "neutral"}>{activeCount ? `${activeCount} klien` : "Belum ada klien"}</Pill>
                  </div>
                  <ul className="mt-2 space-y-1 text-[11.5px] leading-snug text-muted">
                    {v.recallRules.slice(0, 4).map((r) => (
                      <li key={r}>· {r}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-[#eef1ee] px-5 py-4 sm:px-6">
          <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Recall per klien</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">Klik nama klien untuk melihat detail konten, booking, dan guardrail vertical</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#eef1ee] bg-[#f9faf9] text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                <th className="px-5 py-3 sm:px-6">Klien</th>
                <th className="px-4 py-3">Vertical</th>
                <th className="px-4 py-3 text-right">Due</th>
                <th className="px-4 py-3 text-right">Dihubungi</th>
                <th className="px-4 py-3 text-right">Booking</th>
                <th className="px-4 py-3 text-right">Hadir</th>
                <th className="px-4 py-3">Booking rate</th>
                <th className="px-5 py-3 text-right sm:px-6">Nilai kembali</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1ee]">
              {withRecall.map((c) => (
                <tr key={c.id} className="hover:bg-[#fafbfa]">
                  <td className="px-5 py-3.5 sm:px-6">
                    <Link to={`/dashboard/clients/${c.id}`} className="flex items-center gap-2.5">
                      <Avatar label={initials(c.name)} tone={c.tone} size={28} />
                      <span className="font-semibold text-ink">{c.name}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 text-[#4b5b56]">{verticalLabel(verticals, c.vertical)}</td>
                  <td className="px-4 py-3.5 text-right text-[#4b5b56]">{c.recallDue}</td>
                  <td className="px-4 py-3.5 text-right text-[#4b5b56]">{c.recallContacted}</td>
                  <td className="px-4 py-3.5 text-right font-medium text-ink">{c.recallBooked}</td>
                  <td className="px-4 py-3.5 text-right text-[#4b5b56]">{c.recallAttended}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-[90px]">
                        <ProgressBar value={pct(c.recallBooked, c.recallDue)} tone={c.tone} />
                      </div>
                      <span className="text-[12px] text-muted">{pct(c.recallBooked, c.recallDue)}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-ink sm:px-6">{shortIDR(c.recovered)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef1ee] px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Antrian pasien recall</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">{sortedPatients.length} baris pasien di database, diurut dari jatuh tempo terdekat</p>
          </div>
          <Users size={17} className="text-brand" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#eef1ee] bg-[#f9faf9] text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                <th className="px-5 py-3 sm:px-6">Pasien</th>
                <th className="px-4 py-3">Klien</th>
                <th className="px-4 py-3">Treatment</th>
                <th className="px-4 py-3">Jatuh tempo</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right sm:px-6">Estimasi nilai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1ee]">
              {sortedPatients.map((p) => {
                const client = clientMap.get(p.clientId);
                const pack = getVertical(verticals, client?.vertical ?? "dental");
                return (
                  <tr key={p.id}>
                    <td className="px-5 py-3 font-semibold text-ink sm:px-6">{p.name}</td>
                    <td className="px-4 py-3 text-[#4b5b56]">
                      {client?.name ?? "—"} <span className="text-[11.5px] text-muted">· {pack.customerNoun}</span>
                    </td>
                    <td className="px-4 py-3 text-[#33433f]">{p.treatment}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{dayMonth(p.dueDate)} 2026</td>
                    <td className="px-4 py-3">
                      <Pill tone={RECALL_STATUS_TONE[p.status] ?? "neutral"}>{RECALL_STATUS_LABEL[p.status] ?? p.status}</Pill>
                    </td>
                    <td className="px-5 py-3 text-right font-medium text-ink sm:px-6">{shortIDR(p.value)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
