import { clamp } from "./format";
import { getVertical, type VerticalId } from "./verticals";

export interface AuditInput {
  clinic: string;
  vertical: VerticalId;
  city: string;
  patients: number;
  ticket: number;
  rating: number;
  reviews: number;
  lastPost: "minggu" | "bulan" | "lebih" | "tidak";
  reply: "semua" | "sebagian" | "jarang";
  overdue: number;
  recall: "terjadwal" | "rutin" | "manual" | "tidak";
  wa: "cepat" | "jam" | "hari" | "tidak";
  contactWa?: string;
}

export interface AuditDim {
  key: string;
  label: string;
  score: number;
  weight: number;
}

export interface AuditResult {
  dims: AuditDim[];
  total: number;
  overdueCount: number;
  leak: number;
  grade: { label: string; tone: "green" | "blue" | "amber" | "red"; color: string; note: string };
  priorities: AuditDim[];
}

export const AUDIT_DEFAULT: AuditInput = {
  clinic: "",
  vertical: "dental",
  city: "Bandung",
  patients: 600,
  ticket: 400_000,
  rating: 4.5,
  reviews: 40,
  lastPost: "bulan",
  reply: "sebagian",
  overdue: 0.2,
  recall: "manual",
  wa: "jam",
};

export const TICKET_OPTIONS = [
  { value: 200_000, label: "Di bawah Rp 250 rb" },
  { value: 400_000, label: "Rp 250–500 rb" },
  { value: 750_000, label: "Rp 500 rb–1 jt" },
  { value: 1_200_000, label: "Di atas Rp 1 jt" },
];

export function computeAudit(f: AuditInput): AuditResult {
  const gbp = clamp(
    (f.lastPost === "minggu" ? 45 : f.lastPost === "bulan" ? 32 : f.lastPost === "lebih" ? 16 : 6) +
      (f.reviews >= 100 ? 25 : f.reviews >= 50 ? 18 : f.reviews >= 20 ? 10 : 4) +
      (f.rating >= 4.7 ? 20 : f.rating >= 4.5 ? 15 : f.rating >= 4.2 ? 8 : 2) +
      (f.reply === "semua" ? 10 : f.reply === "sebagian" ? 5 : 0),
    0,
    100,
  );

  const review = clamp(
    (f.rating >= 4.8 ? 70 : f.rating >= 4.6 ? 58 : f.rating >= 4.3 ? 42 : f.rating >= 4.0 ? 28 : 14) +
      (f.reviews >= 100 ? 20 : f.reviews >= 50 ? 14 : f.reviews >= 20 ? 8 : 2) +
      (f.reply === "semua" ? 10 : f.reply === "sebagian" ? 4 : 0),
    0,
    100,
  );

  const konten = f.lastPost === "minggu" ? 85 : f.lastPost === "bulan" ? 58 : f.lastPost === "lebih" ? 28 : 8;
  const wa = f.wa === "cepat" ? 88 : f.wa === "jam" ? 55 : f.wa === "hari" ? 28 : 38;

  const recallBase = f.recall === "terjadwal" ? 78 : f.recall === "rutin" ? 58 : f.recall === "manual" ? 38 : 18;
  const overduePenalty = f.overdue <= 0.1 ? 0 : f.overdue <= 0.2 ? 8 : f.overdue <= 0.3 ? 16 : 24;
  const recall = clamp(recallBase - overduePenalty + 10, 0, 100);

  const noun = getVertical(f.vertical).customerNoun;
  const dims: AuditDim[] = [
    { key: "gbp", label: "Google Business", score: gbp, weight: 0.2 },
    { key: "review", label: "Review & balasan", score: review, weight: 0.2 },
    { key: "konten", label: "Konten 30 hari", score: konten, weight: 0.2 },
    { key: "wa", label: "Respons WhatsApp", score: wa, weight: 0.15 },
    { key: "recall", label: `Recall ${noun}`, score: recall, weight: 0.25 },
  ];

  const total = Math.round(dims.reduce((sum, d) => sum + d.score * d.weight, 0));
  const overdueCount = Math.max(0, Math.round(f.patients * f.overdue));
  const leak = overdueCount * f.ticket;

  const grade: AuditResult["grade"] =
    total >= 80
      ? { label: "Sehat", tone: "green", color: "#0f6b5c", note: "Fondasi digital sudah kuat. Tinggal dijaga ritmenya." }
      : total >= 60
        ? { label: "Cukup", tone: "blue", color: "#3a6e8f", note: "Sudah jalan, tapi masih ada kebocoran yang bisa ditutup." }
        : total >= 40
          ? { label: "Perlu perbaikan", tone: "amber", color: "#c4861c", note: "Banyak titik yang belum tergarap. Mulai dari yang paling bocor." }
          : { label: "Kritis", tone: "red", color: "#c9482b", note: `${noun[0].toUpperCase() + noun.slice(1)} dan lead kemungkinan besar lolos tanpa tercatat.` };

  const priorities = [...dims].sort((a, b) => a.score - b.score).slice(0, 3);
  return { dims, total, overdueCount, leak, grade, priorities };
}

export function auditRecommendations(noun: string): Record<string, string> {
  return {
    gbp: "Rapikan Google Business Profile: jam, layanan, foto, Q&A, lalu posting 2–3x seminggu. Ini sumber lead dengan niat beli tertinggi.",
    review: "Jalankan review request setelah kunjungan dan balas semua review dalam 48 jam. Bintang 3 yang dibalas lebih baik daripada dibiarkan.",
    konten: "Kunci ritme konten: 12 konten per bulan untuk mulai, dengan pilar edukasi, promo, dan FAQ jadwal.",
    wa: `Pasang auto-reply dan link booking, lalu targetkan balasan di bawah 5 menit saat jam sibuk. Lead yang telat 3 jam biasanya sudah bertanya ke tempat lain.`,
    recall: `Impor daftar ${noun}, aktifkan recall H-14/H-7 sesuai siklus kunjungan, dan catat recovered revenue-nya setiap bulan.`,
  };
}

export function parseAuditForm(body: Record<string, string | File | (string | File)[]>): AuditInput {
  const s = (key: string, fallback = ""): string => {
    const v = body[key];
    return typeof v === "string" ? v : fallback;
  };
  const n = (key: string, fallback: number): number => {
    const parsed = Number(s(key));
    return Number.isFinite(parsed) ? parsed : fallback;
  };
  const vertical = s("vertical", "dental");
  const pack = getVertical(vertical);
  const oneOf = <T extends string>(key: string, allowed: readonly T[], fallback: T): T => {
    const v = s(key) as T;
    return allowed.includes(v) ? v : fallback;
  };
  return {
    clinic: s("clinic").trim().slice(0, 120),
    vertical: pack.id,
    city: s("city").trim().slice(0, 60) || "Bandung",
    patients: clamp(n("patients", 600), 0, 100_000),
    ticket: clamp(n("ticket", 400_000), 0, 100_000_000),
    rating: clamp(n("rating", 4.5), 1, 5),
    reviews: clamp(Math.round(n("reviews", 40)), 0, 100_000),
    lastPost: oneOf("lastPost", ["minggu", "bulan", "lebih", "tidak"] as const, "bulan"),
    reply: oneOf("reply", ["semua", "sebagian", "jarang"] as const, "sebagian"),
    overdue: clamp(n("overdue", 0.2), 0, 1),
    recall: oneOf("recall", ["terjadwal", "rutin", "manual", "tidak"] as const, "manual"),
    wa: oneOf("wa", ["cepat", "jam", "hari", "tidak"] as const, "jam"),
    contactWa: s("contactWa").trim().slice(0, 30),
  };
}
