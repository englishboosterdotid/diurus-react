import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, CircleCheck, ClipboardList, CircleDollarSign, Plus } from "lucide-react";
import { apiPost } from "../../lib/api";
import { summarizeBookings } from "../../lib/bookings";
import { usePortal } from "../../lib/data";
import { pct, shortIDR } from "../../lib/format";
import { useVerticals } from "../../lib/useVerticals";
import { getVertical } from "../../lib/verticals";
import { BookingForm, BookingTable, SourceBreakdown, type BookingPayload } from "../../components/Booking";
import { Pill, Stat } from "../../components/ui";

export function PortalBookingsPage() {
  const { data, reload, notify } = usePortal();
  const { verticals } = useVerticals();
  const [busyCreate, setBusyCreate] = useState(false);
  const [busyStatusId, setBusyStatusId] = useState<string | null>(null);
  if (!data) return null;

  const { user, client, bookings } = data;
  const preview = user.role === "ops";
  const href = (path: string) => (preview ? `${path}?client=${client.id}` : path);
  const pack = getVertical(verticals, client.vertical);
  const summary = summarizeBookings(bookings);
  const attendRate = pct(summary.attended, summary.total);

  async function createBooking(payload: BookingPayload): Promise<boolean> {
    setBusyCreate(true);
    try {
      const res = await apiPost<{ message: string }>("/api/portal/bookings", { client: preview ? client.id : undefined, ...payload });
      notify(res.message);
      await reload();
      return true;
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal mencatat booking.", "error");
      return false;
    } finally {
      setBusyCreate(false);
    }
  }

  async function changeStatus(id: string, status: "attended" | "cancelled") {
    setBusyStatusId(id);
    try {
      const res = await apiPost<{ message: string }>(`/api/portal/bookings/${id}/status`, { status });
      notify(res.message);
      await reload();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Gagal mengubah booking.", "error");
    } finally {
      setBusyStatusId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">Booking tercatat</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Catat setiap booking yang masuk — dari WhatsApp, DM Instagram, Google Maps, telepon, referral, atau yang datang langsung. Dengan begitu laporan
            menghitung alur penuh: klik → chat → booking → hadir, bukan cuma klik WA.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill tone="outline">{summary.total} booking aktif</Pill>
          <Pill tone={summary.attended ? "green" : "neutral"}>{summary.attended} hadir</Pill>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Booking tercatat" value={String(summary.total)} hint={`${summary.booked} akan datang · ${summary.cancelled} batal`} icon={CalendarCheck} />
        <Stat label="Sudah hadir" value={String(summary.attended)} hint={`${attendRate}% dari booking aktif`} icon={CircleCheck} accent="sky" />
        <Stat label="Nilai booking" value={shortIDR(summary.value)} hint="estimasi dari layanan yang dipesan" icon={ClipboardList} accent="amber" />
        <Stat label="Nilai sudah hadir" value={shortIDR(summary.attendedValue)} hint="terealisasi dari kunjungan" icon={CircleDollarSign} accent="rose" />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_330px]">
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#e9f4ef] text-brand">
                <Plus size={17} />
              </span>
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Catat booking baru</h2>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                  Cukup 10 detik saat {pack.customerNoun} booking lewat telepon, DM, atau datang langsung. Tim Diurus juga mencatat booking dari WA dan recall.
                </p>
              </div>
            </div>
            <div className="mt-4">
              <BookingForm onSubmit={createBooking} busy={busyCreate} />
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef1ee] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Buku booking {client.name}</h2>
                <p className="mt-0.5 text-[12.5px] text-muted">Urut dari tanggal kunjungan terbaru</p>
              </div>
              <Pill tone="outline">Semua sumber</Pill>
            </div>
            <BookingTable rows={bookings} onStatus={(id, status) => void changeStatus(id, status)} busyId={busyStatusId} />
          </section>
        </div>

        <aside className="space-y-5">
          <section className="card p-5 sm:p-6">
            <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">Sumber booking</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">Dari pintu mana {pack.customerNoun} datang</p>
            <div className="mt-4">
              <SourceBreakdown rows={bookings} />
            </div>
            <p className="mt-4 rounded-[12px] bg-[#f7f9f7] px-3.5 py-3 text-[11.5px] leading-relaxed text-muted">
              Booking batal tidak dihitung. Booking dari recall dihitung di sini dan tetap tercatat di corong recall terpisah.
            </p>
          </section>

          <section className="rounded-[20px] bg-ink p-5 text-[#dbe8e3] sm:p-6">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#8fb6a9]">Kenapa dicatat manual?</p>
            <p className="mt-2 text-[13px] leading-relaxed">
              Tidak semua {pack.customerNoun} booking lewat tautan WA: sebagian telepon, DM, atau mampir langsung. Mencatatnya membuat laporan jujur — klik WA
              tetap sinyal minat, booking dan kehadiran yang jadi hasil.
            </p>
            <Link to={href("/portal/report")} className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#cdeadd] hover:underline">
              Lihat laporan bulanan
              <ArrowRight size={13} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
