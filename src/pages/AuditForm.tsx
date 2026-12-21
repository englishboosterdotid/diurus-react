import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { MarketingFooter, MarketingNav } from "../components/Marketing";
import { apiPost } from "../lib/api";
import { TICKET_OPTIONS } from "../lib/audit";
import { useVerticals } from "../lib/useVerticals";
import { getVertical } from "../lib/verticals";

const GROUPS: { key: string; label: string }[] = [
  { key: "core", label: "Vertical inti" },
  { key: "rekomendasi", label: "Rekomendasi riset" },
  { key: "diminta", label: "Diminta · dengan catatan" },
];

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[12.5px] font-medium text-[#43534e]">
      {children}
    </label>
  );
}

export function AuditFormPage() {
  const { verticals } = useVerticals();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [clinic, setClinic] = useState("");
  const [vertical, setVertical] = useState("dental");
  const [city, setCity] = useState("Bandung");
  const [patients, setPatients] = useState("600");
  const [ticket, setTicket] = useState("400000");
  const [rating, setRating] = useState("4.5");
  const [reviews, setReviews] = useState("40");
  const [lastPost, setLastPost] = useState("bulan");
  const [reply, setReply] = useState("sebagian");
  const [overdue, setOverdue] = useState("0.2");
  const [recall, setRecall] = useState("manual");
  const [wa, setWa] = useState("jam");
  const [contactWa, setContactWa] = useState("");

  const pack = getVertical(verticals, vertical);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!clinic.trim()) {
      setError("Nama usaha wajib diisi supaya hasil audit bisa kami simpan.");
      return;
    }
    setBusy(true);
    try {
      const res = await apiPost<{ id: string }>("/api/audit", {
        clinic: clinic.trim(),
        vertical,
        city: city.trim() || "Bandung",
        patients: Number(patients),
        ticket: Number(ticket),
        rating: Number(rating),
        reviews: Number(reviews),
        lastPost,
        reply,
        overdue: Number(overdue),
        recall,
        wa,
        contactWa: contactWa.trim(),
      });
      navigate(`/audit/hasil/${res.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan audit.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f4ec]">
      <MarketingNav verticals={verticals} pack={pack} />
      <main className="wrap py-10 lg:py-14">
        <div className="max-w-[720px]">
          <Link to="/" className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-ink">
            <ArrowLeft size={14} />
            Beranda
          </Link>
          <h1 className="mt-4 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[42px]">
            Audit Kesehatan Digital — gratis, 2 menit.
          </h1>
          <p className="mt-3 max-w-[600px] text-[15px] leading-relaxed text-[#55655f]">
            Isi kondisi {pack.heroNoun} Anda sekarang. Anda langsung dapat skor 5 dimensi, estimasi kebocoran rupiah per bulan, dan 3 prioritas perbaikan — tanpa
            perlu daftar akun.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <form onSubmit={handleSubmit} className="card p-6 sm:p-7">
            {error && (
              <div className="mb-5 rounded-[14px] border border-[#f3cdc1] bg-[#fbe8e2] px-4 py-3 text-[13px] font-medium text-[#a23f24]">{error}</div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="clinic">Nama usaha</FieldLabel>
                <input id="clinic" value={clinic} onChange={(e) => setClinic(e.target.value)} className="field" placeholder="Contoh: Klinik Gigi Senyum Sehat" required />
              </div>
              <div>
                <FieldLabel htmlFor="vertical">Jenis usaha (vertical)</FieldLabel>
                <select id="vertical" value={vertical} onChange={(e) => setVertical(e.target.value)} className="field">
                  {GROUPS.map((g) => (
                    <optgroup key={g.key} label={g.label}>
                      {verticals
                        .filter((v) => v.group === g.key)
                        .map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="city">Kota</FieldLabel>
                <input id="city" value={city} onChange={(e) => setCity(e.target.value)} className="field" placeholder="Bandung" />
              </div>
              <div>
                <FieldLabel htmlFor="patients">Jumlah {pack.customerNoun} aktif / database</FieldLabel>
                <input id="patients" type="number" min="0" value={patients} onChange={(e) => setPatients(e.target.value)} className="field" />
              </div>
              <div>
                <FieldLabel htmlFor="ticket">Tiket rata-rata per kunjungan</FieldLabel>
                <select id="ticket" value={ticket} onChange={(e) => setTicket(e.target.value)} className="field">
                  {TICKET_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="rating">Rating Google saat ini</FieldLabel>
                <input id="rating" type="number" step="0.1" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} className="field" />
              </div>
              <div>
                <FieldLabel htmlFor="reviews">Jumlah review Google</FieldLabel>
                <input id="reviews" type="number" min="0" value={reviews} onChange={(e) => setReviews(e.target.value)} className="field" />
              </div>
              <div>
                <FieldLabel htmlFor="lastPost">Terakhir posting konten</FieldLabel>
                <select id="lastPost" value={lastPost} onChange={(e) => setLastPost(e.target.value)} className="field">
                  <option value="minggu">Minggu ini</option>
                  <option value="bulan">Bulan ini</option>
                  <option value="lebih">Lebih dari sebulan</option>
                  <option value="tidak">Tidak pernah</option>
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="reply">Balas review Google</FieldLabel>
                <select id="reply" value={reply} onChange={(e) => setReply(e.target.value)} className="field">
                  <option value="semua">Semua dibalas</option>
                  <option value="sebagian">Sebagian</option>
                  <option value="jarang">Jarang / tidak pernah</option>
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="wa">Respons WhatsApp</FieldLabel>
                <select id="wa" value={wa} onChange={(e) => setWa(e.target.value)} className="field">
                  <option value="cepat">Di bawah 5 menit (jam kerja)</option>
                  <option value="jam">Dalam hitungan jam</option>
                  <option value="hari">Bisa sehari kemudian</option>
                  <option value="tidak">Sering tidak dibalas</option>
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="recall">Recall {pack.customerNoun} lama</FieldLabel>
                <select id="recall" value={recall} onChange={(e) => setRecall(e.target.value)} className="field">
                  <option value="terjadwal">Terjadwal otomatis per treatment</option>
                  <option value="rutin">Rutin manual</option>
                  <option value="manual">Kalau ingat saja</option>
                  <option value="tidak">Belum pernah</option>
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="overdue">Perkiraan {pack.customerNoun} yang terlambat kembali</FieldLabel>
                <select id="overdue" value={overdue} onChange={(e) => setOverdue(e.target.value)} className="field">
                  <option value="0.05">Hampir tidak ada (&lt;10%)</option>
                  <option value="0.2">Sekitar 20%</option>
                  <option value="0.3">Sekitar 30%</option>
                  <option value="0.4">Lebih dari 40%</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="contactWa">Nomor WhatsApp (opsional, untuk dikirimi hasil)</FieldLabel>
                <input id="contactWa" value={contactWa} onChange={(e) => setContactWa(e.target.value)} className="field" placeholder="0812xxxxxxx" inputMode="tel" />
              </div>
            </div>
            <button type="submit" disabled={busy} className="btn btn-dark mt-6 w-full sm:w-auto">
              {busy ? "Menghitung…" : "Lihat skor & kebocoran"}
              <ArrowUpRight size={16} />
            </button>
            <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
              Skor bersifat estimasi awal, bukan penilaian resmi platform. Data hanya dipakai untuk audit ini dan disimpan sebagai prospek di Ops Console Diurus.
            </p>
          </form>

          <aside className="space-y-4">
            <div className="card p-5">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <ShieldCheck size={15} className="text-brand" />
                Cara kami menilai
              </p>
              <ul className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-[#55655f]">
                <li>
                  <span className="font-semibold text-ink">Google Business (20%)</span> — frekuensi posting, jumlah &amp; rating review, balasan.
                </li>
                <li>
                  <span className="font-semibold text-ink">Review (20%)</span> — rating, volume, konsistensi balasan.
                </li>
                <li>
                  <span className="font-semibold text-ink">Konten 30 hari (20%)</span> — ritme publikasi terakhir.
                </li>
                <li>
                  <span className="font-semibold text-ink">Respons WhatsApp (15%)</span> — kecepatan balasan calon {pack.customerNoun}.
                </li>
                <li>
                  <span className="font-semibold text-ink">Recall (25%)</span> — apakah {pack.customerNoun} lama diingatkan kembali.
                </li>
              </ul>
            </div>
            <div className="rounded-[18px] border border-[#f0dfb9] bg-[#fbf6e9] p-5 text-[12.5px] leading-relaxed text-[#7a5a1d]">
              <p className="font-semibold text-ink">Vertical dengan catatan</p>
              <p className="mt-1.5">
                Sangkal putung hanya untuk praktik berizin; bimbel &amp; kursus bahasa punya siklus recall berbeda (musiman vs intake bergulir). Rekomendasi
                menyesuaikan vertical yang dipilih.
              </p>
            </div>
          </aside>
        </div>
      </main>
      <MarketingFooter verticals={verticals} pack={pack} />
    </div>
  );
}
