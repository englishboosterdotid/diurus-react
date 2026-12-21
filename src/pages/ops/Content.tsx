import { useState } from "react";
import { ArrowRight, CircleCheck, Send } from "lucide-react";
import { apiPost } from "../../lib/api";
import { useOps } from "../../lib/data";
import { dayMonth, initials, parseChannels } from "../../lib/format";
import { FORMAT_TONE, STATUS_LABEL } from "../../lib/tone";
import { Avatar, Pill } from "../../components/ui";

const COLUMNS = [
  { key: "draft", label: "Draft", hint: "AI + operator" },
  { key: "review", label: "Review internal", hint: "cek klaim & mutu" },
  { key: "approval", label: "Approval klien", hint: "menunggu keputusan" },
  { key: "scheduled", label: "Terjadwal", hint: "siap terbit" },
  { key: "published", label: "Terbit", hint: "sudah tayang" },
];

const NEXT_ACTION: Record<string, { status: string; label: string } | undefined> = {
  draft: { status: "review", label: "Kirim ke review" },
  review: { status: "approval", label: "Kirim ke klien" },
  scheduled: { status: "published", label: "Tandai terbit" },
};

export function OpsContentPage() {
  const { data, reload, notify } = useOps();
  const [clientFilter, setClientFilter] = useState("");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  if (!data) return null;

  const { clients, content } = data;
  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const columns = statusFilter ? COLUMNS.filter((c) => c.key === statusFilter) : COLUMNS;
  const items = content.filter(
    (i) =>
      (!clientFilter || i.clientId === clientFilter) &&
      (!statusFilter || i.status === statusFilter) &&
      (!q.trim() || i.title.toLowerCase().includes(q.trim().toLowerCase())),
  );
  const approvalCount = content.filter((c) => c.status === "approval").length;

  async function move(id: string, status: string) {
    setBusyId(id);
    try {
      const res = await apiPost<{ message: string }>(`/api/ops/content/${id}/status`, { status });
      notify(res.message);
      await reload();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal memindahkan konten.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <div className="flex flex-1 flex-wrap items-end gap-3">
          <div className="min-w-[180px] flex-1">
            <label htmlFor="flt-client" className="mb-1.5 block text-[12px] font-medium text-[#43534e]">
              Klien
            </label>
            <select id="flt-client" value={clientFilter} onChange={(e) => setClientFilter(e.target.value)} className="field h-10 py-2 text-[13px]">
              <option value="">Semua klien</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[180px] flex-1">
            <label htmlFor="flt-q" className="mb-1.5 block text-[12px] font-medium text-[#43534e]">
              Cari judul
            </label>
            <input
              id="flt-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="field h-10 py-2 text-[13px]"
              placeholder="Contoh: scaling, vaksin, promo…"
            />
          </div>
          {(clientFilter || q || statusFilter) && (
            <button
              type="button"
              onClick={() => {
                setClientFilter("");
                setQ("");
                setStatusFilter("");
              }}
              className="btn btn-light btn-sm"
            >
              Reset
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
          <span className="text-muted">{items.length} konten</span>
          <span className="font-semibold text-brand">{approvalCount} menunggu approval</span>
        </div>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setStatusFilter("")}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold ${
            !statusFilter ? "border-ink bg-ink text-white" : "border-[#d5dbd4] bg-white text-[#4b5b56] hover:bg-[#f4f6f4]"
          }`}
        >
          Semua kolom
        </button>
        {COLUMNS.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setStatusFilter(c.key)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold ${
              statusFilter === c.key ? "border-ink bg-ink text-white" : "border-[#d5dbd4] bg-white text-[#4b5b56] hover:bg-[#f4f6f4]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className={`grid gap-4 ${columns.length === 1 ? "" : "overflow-x-auto pb-2 lg:grid-cols-5"}`}>
        {columns.map((col) => {
          const list = items.filter((i) => i.status === col.key);
          return (
            <div key={col.key} className={`min-w-0 ${columns.length === 1 ? "" : "lg:min-w-[230px]"}`}>
              <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                <div>
                  <p className="text-[13px] font-bold text-ink">{col.label}</p>
                  <p className="text-[11px] text-muted">{col.hint}</p>
                </div>
                <span className="rounded-full bg-[#e9ece9] px-2 py-0.5 text-[11px] font-bold text-[#4b5b56]">{list.length}</span>
              </div>
              <div className="space-y-2.5">
                {list.length === 0 && <div className="rounded-[14px] border border-dashed border-[#d5dbd4] p-4 text-center text-[12px] text-muted">Kosong</div>}
                {list.map((item) => {
                  const client = clientMap.get(item.clientId);
                  const action = NEXT_ACTION[item.status];
                  return (
                    <article key={item.id} className="card p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <Avatar label={initials(client?.name ?? "?")} tone={client?.tone ?? "#0f6b5c"} size={20} />
                          <span className="truncate text-[11.5px] font-medium text-muted">{client?.name ?? "Klien"}</span>
                        </span>
                        <span className="shrink-0 text-[11px] text-muted">{dayMonth(item.date)}</span>
                      </div>
                      <h3 className="mt-2 text-[13px] font-semibold leading-snug text-ink">{item.title}</h3>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <Pill tone={FORMAT_TONE[item.format] ?? "neutral"} className="px-2! py-0.5! text-[10.5px]!">
                          {item.format}
                        </Pill>
                        {item.rawVideo === 1 && (
                          <Pill tone="blue" className="px-2! py-0.5! text-[10.5px]!">
                            Raw video
                          </Pill>
                        )}
                        {item.compliance === "disclaimer" && (
                          <Pill tone="purple" className="px-2! py-0.5! text-[10.5px]!">
                            Disclaimer
                          </Pill>
                        )}
                      </div>
                      <p className="mt-2 text-[11px] text-muted">
                        {item.pillar} · {parseChannels(item.channels).join(", ")}
                      </p>
                      {item.feedback && (
                        <p className="mt-2 rounded-[10px] bg-[#fbf6e9] px-2.5 py-1.5 text-[11px] leading-snug text-[#7a5a1d]">Revisi klien: “{item.feedback}”</p>
                      )}
                      {action ? (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void move(item.id, action.status)}
                          className="btn btn-light btn-sm mt-3 w-full py-2! text-[12px]!"
                        >
                          {action.label}
                          {action.status === "approval" ? <Send size={13} /> : action.status === "published" ? <CircleCheck size={13} /> : <ArrowRight size={13} />}
                        </button>
                      ) : item.status === "approval" ? (
                        <p className="mt-3 rounded-full bg-[#fbf6e9] px-3 py-1.5 text-center text-[11.5px] font-medium text-[#7a5a1d]">
                          {item.reminded ? "Sudah diingatkan klien" : "Menunggu persetujuan klien"}
                        </p>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11.5px] leading-relaxed text-muted">
        Alur status: Draft → Review internal → Approval klien → Terjadwal → Terbit. Status tiap item: {COLUMNS.map((c) => STATUS_LABEL[c.key]).join(" · ")}. Menandai
        terbit menambah hitungan konten terbit klien.
      </p>
    </div>
  );
}
