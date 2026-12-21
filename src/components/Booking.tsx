import { useId, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import type { Booking } from "../lib/types";
import { BOOKING_SOURCES, BOOKING_STATUS_LABEL, BOOKING_STATUS_TONE, bookingSource, summarizeBookings } from "../lib/bookings";
import { dayMonth, rupiah, shortIDR } from "../lib/format";
import { Pill } from "./ui";

export interface BookingPayload {
  name: string;
  service: string;
  source: string;
  value: number;
  visitDate: string;
  note: string;
}

export function BookingForm({
  onSubmit,
  busy = false,
  today = "2026-12-21",
}: {
  onSubmit: (payload: BookingPayload) => Promise<boolean>;
  busy?: boolean;
  today?: string;
}) {
  const uid = useId();
  const [name, setName] = useState("");
  const [service, setService] = useState("");
  const [source, setSource] = useState("wa");
  const [value, setValue] = useState("");
  const [visitDate, setVisitDate] = useState(today);
  const [note, setNote] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = await onSubmit({
      name: name.trim(),
      service: service.trim(),
      source,
      value: Number(value) || 0,
      visitDate,
      note: note.trim(),
    });
    if (ok) {
      setName("");
      setService("");
      setValue("");
      setNote("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor={`${uid}-name`} className="mb-1.5 block text-[12px] font-medium text-[#43534e]">
          Nama pelanggan
        </label>
        <input
          id={`${uid}-name`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="field h-10 py-2 text-[13px]"
          placeholder="Contoh: Rani P."
          required
        />
      </div>
      <div>
        <label htmlFor={`${uid}-service`} className="mb-1.5 block text-[12px] font-medium text-[#43534e]">
          Layanan
        </label>
        <input
          id={`${uid}-service`}
          value={service}
          onChange={(e) => setService(e.target.value)}
          className="field h-10 py-2 text-[13px]"
          placeholder="Contoh: Scaling / Servis berkala"
          required
        />
      </div>
      <div>
        <label htmlFor={`${uid}-source`} className="mb-1.5 block text-[12px] font-medium text-[#43534e]">
          Sumber booking
        </label>
        <select id={`${uid}-source`} value={source} onChange={(e) => setSource(e.target.value)} className="field h-10 py-2 text-[13px]">
          {BOOKING_SOURCES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${uid}-value`} className="mb-1.5 block text-[12px] font-medium text-[#43534e]">
            Estimasi nilai (Rp)
          </label>
          <input
            id={`${uid}-value`}
            type="number"
            min="0"
            step="1000"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="field h-10 py-2 text-[13px]"
            placeholder="400000"
          />
        </div>
        <div>
          <label htmlFor={`${uid}-visit`} className="mb-1.5 block text-[12px] font-medium text-[#43534e]">
            Tanggal kunjungan
          </label>
          <input
            id={`${uid}-visit`}
            type="date"
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            className="field h-10 py-2 text-[13px]"
            required
          />
        </div>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${uid}-note`} className="mb-1.5 block text-[12px] font-medium text-[#43534e]">
          Catatan (opsional)
        </label>
        <input
          id={`${uid}-note`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="field h-10 py-2 text-[13px]"
          placeholder="Contoh: sebut kode promo SEHAT12 dari Reel scaling"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={busy} className="btn btn-dark btn-sm">
          <Plus size={14} />
          Catat booking
        </button>
        <span className="text-[11.5px] leading-relaxed text-muted">Masuk buku booking klien dan langsung dihitung di laporan bulanan.</span>
      </div>
    </form>
  );
}

export function BookingTable({
  rows,
  onStatus,
  busyId,
}: {
  rows: Booking[];
  onStatus: (id: string, status: "attended" | "cancelled") => void;
  busyId?: string | null;
}) {
  const sorted = [...rows].sort((a, b) => b.visitDate.localeCompare(a.visitDate));
  if (sorted.length === 0) {
    return <p className="px-5 py-8 text-center text-[13px] text-muted sm:px-6">Belum ada booking tercatat.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-[13px]">
        <thead>
          <tr className="border-b border-[#eef1ee] bg-[#f9faf9] text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
            <th className="px-5 py-3 font-semibold sm:px-6">Kunjungan</th>
            <th className="px-4 py-3 font-semibold">Pelanggan</th>
            <th className="px-4 py-3 font-semibold">Sumber</th>
            <th className="px-4 py-3 text-right font-semibold">Nilai</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold sm:px-6">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f1f4f1]">
          {sorted.map((b) => {
            const src = bookingSource(b.source);
            const busy = busyId === b.id;
            return (
              <tr key={b.id} className={b.status === "cancelled" ? "opacity-55" : ""}>
                <td className="whitespace-nowrap px-5 py-3 text-muted sm:px-6">{dayMonth(b.visitDate)} 2026</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{b.name}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted">
                    {b.service}
                    {b.note ? ` · ${b.note}` : ""}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <Pill tone={src.tone}>{src.label}</Pill>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-ink">{rupiah(b.value)}</td>
                <td className="px-4 py-3">
                  <Pill tone={BOOKING_STATUS_TONE[b.status] ?? "neutral"}>{BOOKING_STATUS_LABEL[b.status] ?? b.status}</Pill>
                </td>
                <td className="px-5 py-3 text-right sm:px-6">
                  {b.status === "booked" && (
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onStatus(b.id, "attended")}
                        className="rounded-full border border-[#c9e7da] bg-[#e6f5ee] px-2.5 py-1 text-[11px] font-semibold text-[#0b574a] hover:bg-[#d6efe3] disabled:opacity-50"
                      >
                        Tandai hadir
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onStatus(b.id, "cancelled")}
                        className="rounded-full border border-[#f3cdc1] bg-[#fbe8e2] px-2.5 py-1 text-[11px] font-semibold text-[#a23f24] hover:bg-[#f7d9d0] disabled:opacity-50"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function SourceBreakdown({ rows }: { rows: Booking[] }) {
  const summary = summarizeBookings(rows);
  if (summary.total === 0) {
    return (
      <p className="rounded-xl bg-[#f7f9f7] p-4 text-[12.5px] leading-relaxed text-muted">
        Belum ada booking tercatat. Booking dari WA, DM, Google Maps, telepon, walk-in, referral, dan recall akan muncul di sini.
      </p>
    );
  }
  const max = Math.max(...summary.bySource.map((s) => s.count), 1);
  return (
    <ul className="space-y-3">
      {summary.bySource.map((s) => (
        <li key={s.id}>
          <div className="flex items-center justify-between gap-2 text-[12.5px]">
            <Pill tone={s.tone}>{s.label}</Pill>
            <span className="text-muted">
              <span className="font-semibold text-ink">{s.count}</span> booking · {shortIDR(s.value)}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#eef1ee]">
            <div className="h-full rounded-full bg-brand" style={{ width: `${Math.round((s.count / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
