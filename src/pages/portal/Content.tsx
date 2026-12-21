import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ChevronDown, Hash, MessageSquareText, SquareCheck } from "lucide-react";
import { usePortal } from "../../lib/data";
import { dayMonth, parseChannels, weekdayID } from "../../lib/format";
import { CONTENT_STATUS_TONE, FORMAT_TONE, PORTAL_STATUS_TEXT } from "../../lib/tone";
import { useVerticals } from "../../lib/useVerticals";
import { getVertical } from "../../lib/verticals";
import { EmptyState, Pill } from "../../components/ui";

const FILTERS: { key: string; label: string }[] = [
  { key: "", label: "Semua" },
  { key: "approval", label: "Butuh persetujuan" },
  { key: "scheduled", label: "Terjadwal" },
  { key: "published", label: "Terbit" },
  { key: "review", label: "Disiapkan tim" },
  { key: "draft", label: "Draft" },
];

export function PortalContentPage() {
  const { data } = usePortal();
  const { verticals } = useVerticals();
  const [statusFilter, setStatusFilter] = useState("");
  if (!data) return null;

  const { user, client, content } = data;
  const preview = user.role === "ops";
  const href = (path: string) => (preview ? `${path}?client=${client.id}` : path);
  const pack = getVertical(verticals, client.vertical);
  const sorted = content.filter((i) => !statusFilter || i.status === statusFilter).sort((a, b) => b.date.localeCompare(a.date));
  const counts = {
    approval: content.filter((i) => i.status === "approval").length,
    scheduled: content.filter((i) => i.status === "scheduled").length,
    published: content.filter((i) => i.status === "published").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">Konten {client.name}</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Semua konten yang diproduksi Diurus untuk {pack.label.toLowerCase()} Anda — dari yang masih disiapkan sampai yang sudah terbit di channel resmi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill tone="green">{counts.published} terbit</Pill>
          <Pill tone="purple">{counts.scheduled} terjadwal</Pill>
          <Pill tone={counts.approval ? "amber" : "neutral"}>{counts.approval} butuh persetujuan</Pill>
        </div>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => {
          const active = statusFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setStatusFilter(f.key)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold ${
                active ? "border-ink bg-ink text-white" : "border-[#d5dbd4] bg-white text-[#4b5b56] hover:bg-[#f4f6f4]"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Belum ada konten di filter ini"
          text="Coba pilih filter lain atau lihat semua konten."
          action={
            <button type="button" onClick={() => setStatusFilter("")} className="btn btn-light btn-sm">
              Lihat semua konten
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {sorted.map((item) => {
            const channels = parseChannels(item.channels);
            const [day, mon] = dayMonth(item.date).split(" ");
            return (
              <article key={item.id} className="card p-4 sm:p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-[14px] border border-[#e3e8e3] bg-[#f7f9f7]">
                    <span className="text-[18px] font-bold leading-none text-ink">{day}</span>
                    <span className="mt-0.5 text-[10.5px] font-semibold uppercase text-muted">{mon}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="text-[15px] font-bold leading-snug tracking-[-0.015em] text-ink">{item.title}</h2>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays size={13} />
                            {weekdayID(item.date)}, {dayMonth(item.date)} 2026
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Hash size={13} />
                            {channels.join(" · ")}
                          </span>
                        </p>
                      </div>
                      <Pill tone={CONTENT_STATUS_TONE[item.status] ?? "neutral"}>{PORTAL_STATUS_TEXT[item.status] ?? item.status}</Pill>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <Pill tone={FORMAT_TONE[item.format] ?? "neutral"}>{item.format}</Pill>
                      <Pill tone="outline">{item.pillar}</Pill>
                      {item.rawVideo === 1 && <Pill tone="blue">Raw video</Pill>}
                      {item.compliance === "disclaimer" && <Pill tone="purple">Disclaimer</Pill>}
                    </div>

                    {item.feedback && (
                      <p className="mt-3 rounded-[12px] bg-[#fbf6e9] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#7a5a1d]">
                        <span className="font-semibold text-ink">Catatan revisi Anda:</span> “{item.feedback}”
                      </p>
                    )}

                    <details className="group mt-3 rounded-[14px] border border-[#eef1ee] bg-[#f9faf9]">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-[12.5px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                        <span className="inline-flex items-center gap-1.5">
                          <MessageSquareText size={14} className="text-muted" />
                          Lihat caption
                        </span>
                        <ChevronDown size={14} className="text-muted transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="whitespace-pre-line border-t border-[#eef1ee] px-3.5 py-3.5 text-[13px] leading-relaxed text-[#26332f]">{item.caption}</div>
                    </details>

                    {item.status === "approval" && (
                      <Link to={href("/portal/approvals")} className="btn btn-dark btn-sm mt-3">
                        <SquareCheck size={14} />
                        Review &amp; setujui
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
