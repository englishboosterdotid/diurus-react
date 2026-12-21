import { Link } from "react-router-dom";
import { CalendarClock, ShieldCheck } from "lucide-react";
import { Funnel, Pill } from "../../components/ui";
import { usePortal } from "../../lib/data";
import { dayMonth, pct, rupiah } from "../../lib/format";
import { RECALL_STATUS_LABEL, RECALL_STATUS_TONE } from "../../lib/tone";
import { useVerticals } from "../../lib/useVerticals";
import { getVertical } from "../../lib/verticals";

export function PortalRecallPage() {
  const { data } = usePortal();
  const { verticals } = useVerticals();
  if (!data) return null;

  const { user, client, patients } = data;
  const preview = user.role === "ops";
  const href = (path: string) => (preview ? `${path}?client=${client.id}` : path);
  const pack = getVertical(verticals, client.vertical);
  const hasRecall = client.recallDue > 0;
  const sorted = [...patients].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const active = sorted.filter((p) => p.status !== "attended");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">Recall {pack.customerNoun}</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Mengingatkan {pack.customerNoun} lama yang sudah jatuh tempo kontrol lewat WhatsApp resmi — dengan pesan yang sopan, sesuai siklus kunjungan, dan
            tercatat hasilnya.
          </p>
        </div>
        <Pill tone={hasRecall ? "green" : "outline"} className="w-fit px-3 py-1.5">
          {hasRecall ? "Recall aktif di paket Anda" : "Tidak termasuk paket"}
        </Pill>
      </div>

      {pack.group === "diminta" && (
        <div className="rounded-[18px] border border-[#f0dfb9] bg-[#fbf6e9] px-4 py-3.5 text-[12.5px] leading-relaxed text-[#7a5a1d]">
          <span className="font-semibold text-ink">Catatan vertical {pack.label}:</span> {pack.note ?? pack.complianceNote}
        </div>
      )}

      {!hasRecall ? (
        <div className="card px-6 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fbf1dc] text-[#8a5c10]">
            <CalendarClock size={22} />
          </span>
          <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-ink">Paket {client.tier} belum termasuk recall otomatis</h2>
          <p className="mx-auto mt-1.5 max-w-md text-[13.5px] leading-relaxed text-muted">
            Upgrade ke Growth untuk menghubungi lagi {pack.customerNoun} lama secara terjadwal dan mengisi jadwal kosong. Estimasi nilai kembali bisa mencapai
            puluhan juta rupiah per tahun.
          </p>
          <Link to={href("/portal/report")} className="btn btn-dark btn-sm mt-5">
            Lihat laporan bulanan
          </Link>
        </div>
      ) : (
        <>
          <section className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
            <div className="card p-5 sm:p-6">
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Corong recall bulan ini</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">Dari daftar {pack.customerNoun} jatuh tempo sampai yang benar-benar datang</p>
              <div className="mt-5">
                <Funnel
                  stages={[
                    { label: "Jatuh tempo", value: client.recallDue, hint: "dari daftar kunjungan" },
                    { label: "Dihubungi via WA", value: client.recallContacted, hint: `${pct(client.recallContacted, client.recallDue)}%` },
                    { label: "Membalas", value: client.recallReplied, hint: `${pct(client.recallReplied, client.recallDue)}%` },
                    { label: "Booking", value: client.recallBooked, hint: `${pct(client.recallBooked, client.recallDue)}%` },
                    { label: "Hadir", value: client.recallAttended, hint: `${pct(client.recallAttended, client.recallDue)}%` },
                  ]}
                />
              </div>
            </div>

            <div className="card p-5 sm:p-6">
              <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Aturan recall {pack.label}</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">Siklus pengingat yang dipakai tim Diurus untuk vertical Anda</p>
              <ul className="mt-4 space-y-2.5">
                {pack.recallRules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5 rounded-[12px] bg-[#f7f9f7] px-3.5 py-2.5 text-[13px] text-[#26332f]">
                    <CalendarClock size={15} className="mt-0.5 shrink-0 text-brand" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-[14px] bg-[#f7f9f7] p-4">
                <p className="text-[12px] text-muted">Estimasi nilai booking kembali</p>
                <p className="mt-1 text-[24px] font-bold leading-none tracking-[-0.03em] text-ink">{rupiah(client.recovered)}</p>
                <p className="mt-2 text-[12px] leading-relaxed text-muted">
                  {client.recallBooked} dari {client.recallDue} {pack.customerNoun} jatuh tempo sudah booking ulang.
                </p>
              </div>
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef1ee] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Daftar {pack.customerNoun} dalam antrian recall</h2>
                <p className="mt-0.5 text-[12.5px] text-muted">
                  {active.length} masih dalam proses · {sorted.length - active.length} sudah hadir
                </p>
              </div>
              <Pill tone="outline">Data dari daftar kunjungan {client.name}</Pill>
            </div>

            {sorted.length === 0 ? (
              <p className="px-5 py-10 text-center text-[13px] text-muted sm:px-6">Belum ada {pack.customerNoun} yang masuk antrian recall bulan ini.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#eef1ee] text-[11.5px] uppercase tracking-[0.08em] text-muted">
                      <th className="px-5 py-3 font-semibold sm:px-6">Nama</th>
                      <th className="px-4 py-3 font-semibold">Layanan</th>
                      <th className="px-4 py-3 font-semibold">Kunjungan terakhir</th>
                      <th className="px-4 py-3 font-semibold">Jatuh tempo</th>
                      <th className="px-4 py-3 font-semibold">Estimasi nilai</th>
                      <th className="px-5 py-3 font-semibold sm:px-6">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f4f1]">
                    {sorted.map((p) => (
                      <tr key={p.id}>
                        <td className="px-5 py-3.5 font-semibold text-ink sm:px-6">{p.name}</td>
                        <td className="px-4 py-3.5 text-[#33433f]">{p.treatment}</td>
                        <td className="px-4 py-3.5 text-muted">{dayMonth(p.lastVisit)} 2026</td>
                        <td className="px-4 py-3.5 text-muted">{dayMonth(p.dueDate)} 2026</td>
                        <td className="px-4 py-3.5 font-medium text-ink">{rupiah(p.value)}</td>
                        <td className="px-5 py-3.5 sm:px-6">
                          <Pill tone={RECALL_STATUS_TONE[p.status] ?? "neutral"}>{RECALL_STATUS_LABEL[p.status] ?? p.status}</Pill>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <p className="flex items-start gap-2 rounded-[16px] bg-[#f7f9f7] px-4 py-3.5 text-[12px] leading-relaxed text-muted">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand" />
            <span>
              Pesan recall dikirim dari nomor WhatsApp resmi {client.name} dan hanya ke {pack.customerNoun} yang pernah berkunjung. Balasan masuk ke kotak masuk
              yang dipantau tim Diurus. {pack.disclaimer}
            </span>
          </p>
        </>
      )}
    </div>
  );
}
