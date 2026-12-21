import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, MessageCircle, RotateCcw } from "lucide-react";
import { MarketingFooter, MarketingNav } from "../components/Marketing";
import { ErrorBox, Loading, Pill, ScoreRing } from "../components/ui";
import { apiGet } from "../lib/api";
import { auditRecommendations } from "../lib/audit";
import { shortIDR, waLink } from "../lib/format";
import { useVerticals } from "../lib/useVerticals";
import { getVertical } from "../lib/verticals";
import type { AuditResponse } from "../lib/types";

export function AuditResultPage() {
  const { id } = useParams<{ id: string }>();
  const { verticals } = useVerticals();
  const [data, setData] = useState<AuditResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setData(null);
    setError(null);
    apiGet<AuditResponse>(`/api/audit/${id}`)
      .then((res) => {
        if (alive) setData(res);
      })
      .catch((e) => {
        if (alive) setError(e instanceof Error ? e.message : "Hasil audit tidak ditemukan.");
      });
    return () => {
      alive = false;
    };
  }, [id]);

  const pack = data ? getVertical(verticals, data.vertical) : verticals[0];

  if (error) {
    return (
      <div className="min-h-screen bg-[#f7f4ec]">
        <MarketingNav verticals={verticals} pack={pack} />
        <main className="wrap max-w-[640px] py-16">
          <ErrorBox message={error} />
          <div className="mt-5 text-center">
            <Link to="/audit" className="btn btn-dark btn-sm">
              Hitung ulang audit
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (!data || !pack) {
    return (
      <div className="min-h-screen bg-[#f7f4ec]">
        <MarketingNav verticals={verticals} />
        <Loading label="Menyiapkan hasil audit…" />
      </div>
    );
  }

  const { result, input } = data;
  const noun = pack.customerNoun;
  const recs = auditRecommendations(noun);
  const waMessage = `Halo Diurus, saya baru cek Audit Kesehatan Digital.\n\nUsaha: ${input.clinic} (${pack.label}, ${input.city})\nSkor: ${result.total}/100 (${result.grade.label})\nEstimasi bocor: ${shortIDR(result.leak)}/bulan\n\nSaya mau jadwalkan audit 30 menit.`;

  return (
    <div className="min-h-screen bg-[#f7f4ec]">
      <MarketingNav verticals={verticals} pack={pack} />
      <main className="wrap py-10 lg:py-14">
        <Link to="/audit" className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-ink">
          <ArrowLeft size={14} />
          Hitung ulang
        </Link>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_330px]">
          <div className="space-y-5">
            <section className="card p-6 sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="shrink-0">
                  <ScoreRing score={result.total} color={result.grade.color} label={`dari 100 · ${result.grade.label}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-brand">Hasil Audit Kesehatan Digital</p>
                  <h1 className="mt-1.5 text-[28px] font-bold leading-tight tracking-[-0.03em] text-ink sm:text-[34px]">{data.clinic}</h1>
                  <p className="mt-1.5 text-[13.5px] text-muted">
                    {pack.label} · {data.city} · {input.patients.toLocaleString("id-ID")} {noun} di database · tiket rata-rata {shortIDR(input.ticket)}
                  </p>
                  <p className="mt-3 max-w-[520px] text-[14px] leading-relaxed text-[#33433f]">{result.grade.note}</p>
                </div>
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[20px] border border-[#f3cdc1] bg-[#fbe8e2] p-5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#a23f24]">Estimasi bocor per bulan</p>
                <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.03em] text-[#7c2d18]">{shortIDR(result.leak)}</p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-[#8f3a22]">
                  Sekitar {result.overdueCount.toLocaleString("id-ID")} {noun} terlambat kembali × tiket rata-rata {shortIDR(input.ticket)}. Uang yang seharusnya
                  masih berputar di tempat Anda.
                </p>
              </div>
              <div className="rounded-[20px] border border-[#e0ddd1] bg-white p-5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-brand">Langkah berikutnya</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#33433f]">
                  Kirim hasil ini ke tim Diurus lewat WhatsApp. Kami bantu cek detailnya di audit 30 menit dan tunjukkan mana yang paling cepat menghasilkan {noun}{" "}
                  kembali.
                </p>
                <a href={waLink(waMessage)} target="_blank" rel="noreferrer" className="btn btn-brand btn-sm mt-4 w-full">
                  <MessageCircle size={15} />
                  Kirim hasil &amp; jadwalkan audit
                </a>
                <Link to="/audit" className="btn btn-light btn-sm mt-2 w-full">
                  <RotateCcw size={14} />
                  Hitung ulang
                </Link>
              </div>
            </section>

            <section className="card p-5 sm:p-6">
              <h2 className="text-[17px] font-bold tracking-[-0.02em] text-ink">Rincian 5 dimensi</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">Skor 0–100 per dimensi, dengan bobot kontribusi ke skor total</p>
              <div className="mt-5 space-y-4">
                {result.dims.map((d) => (
                  <div key={d.key}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-[13px]">
                      <span className="font-medium text-ink">
                        {d.label} <span className="ml-1 text-[11.5px] font-normal text-muted">bobot {Math.round(d.weight * 100)}%</span>
                      </span>
                      <span className="font-semibold text-ink">{d.score}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#eef1ee]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${d.score}%`, background: d.score >= 70 ? "#0f6b5c" : d.score >= 45 ? "#c4861c" : "#c9482b" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card p-5 sm:p-6">
              <h2 className="text-[17px] font-bold tracking-[-0.02em] text-ink">3 prioritas perbaikan</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">Dari skor terendah — mulai dari sini supaya dampaknya paling cepat terasa</p>
              <ol className="mt-5 space-y-4">
                {result.priorities.map((p, i) => (
                  <li key={p.key} className="flex gap-4 rounded-[16px] border border-[#eef1ee] p-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-bold text-white">{i + 1}</span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[14.5px] font-semibold text-ink">{p.label}</p>
                        <Pill tone={p.score < 45 ? "red" : "amber"}>skor {p.score}</Pill>
                      </div>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#33433f]">{recs[p.key]}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <div className="card p-5 sm:p-6">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">Kalau cocok, mulai dari mana?</p>
              <p className="mt-2 text-[14px] leading-relaxed text-[#33433f]">
                <strong className="font-semibold text-ink">Pilot 30 Hari</strong> — {shortIDR(pack.pilot)} untuk {pack.label.toLowerCase()}, sekali bayar, tanpa
                kontrak. Scope Quick Win: 2 channel, 12 konten, review request, recall satu daftar {noun}, laporan hari ke-30. Kalau lanjut, bulan pilot dihitung
                sebagai bulan pertama Founding ({shortIDR(pack.founding)}/bulan × 6).
              </p>
              <Link to="/#harga" className="btn btn-dark btn-sm mt-4 w-full">
                Lihat harga lengkap
                <ArrowUpRight size={14} />
              </Link>
              <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
                Hasil ini tersimpan sebagai prospek di Ops Console Diurus (ID {data.id}). Tim akan menindaklanjuti sesuai nomor WhatsApp yang Anda isi.
              </p>
            </div>
            {pack.group === "diminta" && (
              <div className="rounded-[18px] border border-[#f0dfb9] bg-[#fbf6e9] p-4 text-[12px] leading-relaxed text-[#7a5a1d]">
                <p className="font-semibold text-ink">Catatan vertical {pack.label}</p>
                <p className="mt-1.5">{pack.note ?? pack.complianceNote}</p>
              </div>
            )}
          </aside>
        </div>
      </main>
      <MarketingFooter verticals={verticals} pack={pack} />
    </div>
  );
}
