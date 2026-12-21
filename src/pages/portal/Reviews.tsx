import { useState } from "react";
import { Link } from "react-router-dom";
import { Send, Sparkles, Star } from "lucide-react";
import { apiPost } from "../../lib/api";
import { usePortal } from "../../lib/data";
import { dayMonth, initials, rupiah } from "../../lib/format";
import { useVerticals } from "../../lib/useVerticals";
import { getVertical } from "../../lib/verticals";
import { Avatar, EmptyState, Pill, Stars } from "../../components/ui";

export function PortalReviewsPage() {
  const { data, reload, notify } = usePortal();
  const { verticals } = useVerticals();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  if (!data) return null;

  const { user, client, reviews } = data;
  const preview = user.role === "ops";
  const href = (path: string) => (preview ? `${path}?client=${client.id}` : path);
  const pack = getVertical(verticals, client.vertical);
  const sorted = [...reviews].sort((a, b) => b.date.localeCompare(a.date));
  const pending = sorted.filter((r) => !r.replied);
  const done = sorted.filter((r) => r.replied);
  const avg = sorted.length ? sorted.reduce((s, r) => s + r.rating, 0) / sorted.length : client.rating;

  async function sendReply(id: string, fallback: string) {
    const reply = (drafts[id] ?? fallback).trim();
    if (!reply) {
      notify("Balasan tidak boleh kosong.", "warn");
      return;
    }
    setBusyId(id);
    try {
      const res = await apiPost<{ message: string }>(`/api/portal/reviews/${id}/reply`, { reply });
      notify(res.message);
      await reload();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal mengirim balasan.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">Review Google Business</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Diurus memantau review baru dan menyiapkan draf balasan yang sopan sesuai gaya {pack.label.toLowerCase()} Anda. Cek, ubah bila perlu, lalu kirim.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill tone="outline">Rating {avg.toFixed(1)} ★</Pill>
          <Pill tone={pending.length ? "amber" : "green"}>{pending.length ? `${pending.length} perlu dibalas` : "Semua sudah dibalas"}</Pill>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="card p-5">
          <p className="text-[13px] font-medium text-muted">Review bulan ini</p>
          <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">{client.newReviews}</p>
          <p className="mt-2.5 text-[12px] text-muted">target 8–12 review baru</p>
        </div>
        <div className="card p-5">
          <p className="text-[13px] font-medium text-muted">Rating rata-rata</p>
          <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">{client.rating.toFixed(1)}</p>
          <p className="mt-2.5 text-[12px] text-muted">dari {sorted.length} review terbaru</p>
        </div>
        <div className="card p-5">
          <p className="text-[13px] font-medium text-muted">Sudah dibalas</p>
          <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">{done.length}</p>
          <p className="mt-2.5 text-[12px] text-muted">target balas &lt; 48 jam</p>
        </div>
        <div className="card p-5">
          <p className="text-[13px] font-medium text-muted">Nilai booking kembali</p>
          <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">{rupiah(client.recovered)}</p>
          <p className="mt-2.5 text-[12px] text-muted">dari {pack.customerNoun} yang kembali</p>
        </div>
      </section>

      {pending.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Perlu balasan Anda</h2>
          {pending.map((r) => (
            <article key={r.id} className="card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar label={initials(r.author)} tone="#4b5b56" size={38} />
                  <div>
                    <p className="text-[14px] font-semibold text-ink">{r.author}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-[12px] text-muted">
                      <Stars rating={r.rating} />
                      {dayMonth(r.date)}
                    </p>
                  </div>
                </div>
                <Pill tone="amber">Belum dibalas</Pill>
              </div>

              <p className="mt-4 rounded-[14px] border border-[#eef1ee] bg-[#f9faf9] p-4 text-[13.5px] leading-relaxed text-[#26332f]">“{r.text}”</p>

              <div className="mt-4">
                <label htmlFor={`reply-${r.id}`} className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                  <Sparkles size={14} className="text-brand" />
                  Draf balasan dari Diurus — boleh diedit
                </label>
                <textarea
                  id={`reply-${r.id}`}
                  rows={4}
                  value={drafts[r.id] ?? r.draftReply}
                  onChange={(e) => setDrafts((d) => ({ ...d, [r.id]: e.target.value }))}
                  className="field mt-2 text-[13px] leading-relaxed"
                />
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <button type="button" disabled={busyId === r.id} onClick={() => void sendReply(r.id, r.draftReply)} className="btn btn-brand btn-sm">
                    <Send size={14} />
                    Setujui &amp; kirim balasan
                  </button>
                  <span className="text-[12px] text-muted">Balasan langsung tayang di Google Business Profile {client.name}.</span>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {done.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Sudah dibalas</h2>
          {done.map((r) => (
            <article key={r.id} className="card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar label={initials(r.author)} tone="#4b5b56" size={32} />
                  <div>
                    <p className="text-[13.5px] font-semibold text-ink">{r.author}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-[12px] text-muted">
                      <Stars rating={r.rating} />
                      {dayMonth(r.date)}
                    </p>
                  </div>
                </div>
                <Pill tone="green">Sudah dibalas</Pill>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-[#33433f]">“{r.text}”</p>
              {r.draftReply && (
                <div className="mt-3 rounded-[12px] border-l-2 border-brand bg-[#f3f8f6] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#26332f]">
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-brand">Balasan {client.name}</p>
                  {r.draftReply}
                </div>
              )}
            </article>
          ))}
        </section>
      )}

      {sorted.length === 0 && (
        <EmptyState
          icon={Star}
          title="Belum ada review bulan ini"
          text="Review baru dari Google Business akan muncul di sini beserta draf balasannya. Tim Diurus juga menjalankan review request setelah kunjungan."
          action={
            <Link to={href("/portal")} className="btn btn-light btn-sm">
              Kembali ke ringkasan
            </Link>
          }
        />
      )}
    </div>
  );
}
