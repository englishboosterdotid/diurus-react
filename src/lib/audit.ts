export function auditRecommendations(noun: string): Record<string, string> {
  return {
    gbp: "Rapikan Google Business Profile: jam, layanan, foto, Q&A, lalu posting 2–3x seminggu. Ini sumber lead dengan niat beli tertinggi.",
    review: "Jalankan review request setelah kunjungan dan balas semua review dalam 48 jam. Bintang 3 yang dibalas lebih baik daripada dibiarkan.",
    konten: "Kunci ritme konten: 12 konten per bulan untuk mulai, dengan pilar edukasi, promo, dan FAQ jadwal.",
    wa: "Pasang auto-reply dan link booking, lalu targetkan balasan di bawah 5 menit saat jam sibuk. Lead yang telat 3 jam biasanya sudah bertanya ke tempat lain.",
    recall: `Impor daftar ${noun}, aktifkan recall H-14/H-7 sesuai siklus kunjungan, dan catat recovered revenue-nya setiap bulan.`,
  };
}

export const TICKET_OPTIONS = [
  { value: 200_000, label: "Di bawah Rp 250 rb" },
  { value: 400_000, label: "Rp 250–500 rb" },
  { value: 750_000, label: "Rp 500 rb–1 jt" },
  { value: 1_200_000, label: "Di atas Rp 1 jt" },
];
