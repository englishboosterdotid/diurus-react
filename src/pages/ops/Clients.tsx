import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building, CircleDollarSign, TrendingUp, Users } from "lucide-react";
import { useOps } from "../../lib/data";
import { initials, pct, shortIDR } from "../../lib/format";
import { useVerticals } from "../../lib/useVerticals";
import { verticalLabel } from "../../lib/verticals";
import { Avatar, HealthBadge, Pill, ProgressBar, Stat } from "../../components/ui";
import type { Client } from "../../lib/types";

const FILTERS: { key: string; label: string; match: (c: Client) => boolean }[] = [
  { key: "all", label: "Semua", match: () => true },
  { key: "founding", label: "Founding", match: (c) => c.stage === "Founding" },
  { key: "retainer", label: "Retainer", match: (c) => c.stage === "Active" },
  { key: "pilot", label: "Pilot", match: (c) => c.stage === "Pilot" },
  { key: "lighthouse", label: "Lighthouse", match: (c) => c.stage === "Lighthouse" },
];

function StagePill({ stage }: { stage: string }) {
  if (stage === "Founding") return <Pill tone="amber">Founding Clinic</Pill>;
  if (stage === "Lighthouse") return <Pill tone="purple">Lighthouse Pilot</Pill>;
  if (stage === "Pilot") return <Pill tone="blue">Pilot 30 hari</Pill>;
  return <Pill tone="outline">Retainer aktif</Pill>;
}

export function OpsClientsPage() {
  const { data } = useOps();
  const { verticals } = useVerticals();
  const [filter, setFilter] = useState("all");
  if (!data) return null;

  const { clients, content } = data;
  const active = FILTERS.find((f) => f.key === filter) ?? FILTERS[0];
  const visible = clients.filter(active.match);
  const pending = content.filter((c) => c.status === "approval").length;
  const mrr = clients.reduce((s, c) => s + c.mrr, 0);

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Total klien" value={String(clients.length)} hint={`${clients.filter((c) => c.stage === "Active").length} retainer aktif`} icon={Building} />
        <Stat label="MRR" value={shortIDR(mrr)} hint="retainer bulanan berjalan" icon={CircleDollarSign} accent="sky" />
        <Stat label="Menunggu approval" value={String(pending)} hint="konten di portal klien" icon={Users} accent="amber" />
        <Stat label="Total nilai kembali" value={shortIDR(clients.reduce((s, c) => s + c.recovered, 0))} hint="dari recall & booking tercatat" icon={TrendingUp} accent="rose" />
      </section>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => {
          const count = clients.filter(f.match).length;
          const isActive = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold ${
                isActive ? "border-ink bg-ink text-white" : "border-[#d5dbd4] bg-white text-[#4b5b56] hover:bg-[#f4f6f4]"
              }`}
            >
              {f.label} <span className={isActive ? "text-white/70" : "text-muted"}>{count}</span>
            </button>
          );
        })}
      </div>

      <section className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#eef1ee] bg-[#f9faf9] text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                <th className="px-5 py-3 sm:px-6">Klien</th>
                <th className="px-4 py-3">Vertical</th>
                <th className="px-4 py-3">Paket</th>
                <th className="px-4 py-3">Kesehatan</th>
                <th className="px-4 py-3">Konten</th>
                <th className="px-4 py-3 text-right">ALA</th>
                <th className="px-4 py-3 text-right">Nilai kembali</th>
                <th className="px-5 py-3 text-right sm:px-6">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1ee]">
              {visible.map((c) => {
                const items = content.filter((i) => i.clientId === c.id);
                const pendingCount = items.filter((i) => i.status === "approval").length;
                return (
                  <tr key={c.id} className="hover:bg-[#fafbfa]">
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="flex items-center gap-3">
                        <Avatar label={initials(c.name)} tone={c.tone} size={36} />
                        <div className="min-w-0">
                          <Link to={`/dashboard/clients/${c.id}`} className="font-semibold text-ink hover:underline">
                            {c.name}
                          </Link>
                          <p className="mt-0.5 text-[11.5px] text-muted">
                            {c.city} · {c.contactName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#4b5b56]">{verticalLabel(verticals, c.vertical)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Pill tone="outline">{c.tier}</Pill>
                        <StagePill stage={c.stage} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <HealthBadge health={c.health} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="w-[110px]">
                        <div className="mb-1 flex justify-between text-[11.5px] text-muted">
                          <span>{c.contentPublished}/{c.contentTarget}</span>
                          <span>{pct(c.contentPublished, c.contentTarget)}%</span>
                        </div>
                        <ProgressBar value={pct(c.contentPublished, c.contentTarget)} tone={c.tone} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right text-[#4b5b56]">{c.ala}</td>
                    <td className="px-4 py-3.5 text-right font-semibold text-ink">{shortIDR(c.recovered)}</td>
                    <td className="px-5 py-3.5 text-right sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        {pendingCount > 0 && <Pill tone="amber">{pendingCount} approval</Pill>}
                        <Link to={`/dashboard/clients/${c.id}`} className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand hover:underline">
                          Detail
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    </td>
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
