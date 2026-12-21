// Vertical packs — satu sumber kebenaran untuk label, harga, pilar konten,
// aturan recall, dan guardrail compliance tiap vertical.

export type VerticalId =
  | "dental"
  | "aesthetic"
  | "salon"
  | "hewan"
  | "fisio"
  | "bengkel"
  | "barbershop"
  | "spa"
  | "sangkal_putung"
  | "bimbel"
  | "kursus_bahasa";

export type TierName = "Starter" | "Growth" | "Pro";
export type VerticalGroup = "core" | "rekomendasi" | "diminta";

export interface TierDef {
  name: TierName;
  price: number;
  desc: string;
  popular?: boolean;
}

export interface VerticalPack {
  id: VerticalId;
  label: string;
  tag: string;
  tone: string;
  group: VerticalGroup;
  badge: string;
  desc: string;
  customerNoun: string;
  /** Nama pendek vertical untuk headline & judul halaman, mis. "klinik gigi". */
  heroNoun: string;
  pillars: string[];
  recallRules: string[];
  channels: string;
  forbidden: string[];
  disclaimer: string;
  complianceNote: string;
  pricing: TierDef[];
  pilot: number;
  founding: number;
  score?: number;
  note?: string;
}

export const TIER_FEATURES: Record<TierName, string[]> = {
  Starter: [
    "12 konten/bulan (2 video pendek edit raw)",
    "2 channel + Google Business Profile",
    "Review request + link Google review",
    "Laporan bulanan",
  ],
  Growth: [
    "20 konten/bulan (4 video pendek edit raw)",
    "4 channel + Google Business",
    "Balasan review + monitoring",
    "WA reminder & follow-up",
    "Recall terjadwal + win-back",
    "Kuota 300 pesan WA utility",
    "Laporan bulanan + ringkasan naratif",
  ],
  Pro: [
    "30 konten/bulan (8 video pendek edit raw)",
    "Semua channel relevan",
    "Lead inbox WA/IG",
    "Kampanye promo 2x/bulan",
    "Recall multi-cabang (s.d. 3 cabang)",
    "Laporan 2 mingguan + sesi strategi",
  ],
};

export const VERTICALS: VerticalPack[] = [
  {
    id: "dental",
    label: "Klinik gigi",
    tag: "Dental pack",
    tone: "#0f6b5c",
    group: "core",
    badge: "Inti",
    desc: "Pasien kontrol dan scaling adalah mesin pertumbuhan. Kami jaga jadwalnya tetap terisi.",
    customerNoun: "pasien",
    heroNoun: "klinik gigi",
    pillars: ["Edukasi perawatan", "Before–after (berizin)", "Promo paket", "FAQ & jadwal"],
    recallRules: ["Scaling — 180 hari", "Kontrol behel — 28 hari", "Kontrol pasca tambal — 14 hari", "Whitening — 365 hari"],
    channels: "IG · FB · TikTok · Google Business · WA",
    forbidden: ["dijamin sembuh", "tanpa rasa sakit", "termurah", "lebih baik dari dokter lain"],
    disclaimer: "Hasil dapat berbeda tiap individu. Foto/video digunakan dengan izin pasien.",
    complianceNote: "Permenkes 1787/2010: tanpa janji hasil, before–after wajib izin pasien + disclaimer.",
    pricing: [
      { name: "Starter", price: 1_299_000, desc: "Klinik yang baru mulai rapi-rapi." },
      { name: "Growth", price: 3_499_000, desc: "Paling pas untuk klinik gigi yang mau pasiennya kembali.", popular: true },
      { name: "Pro", price: 6_999_000, desc: "Klinik multi-lokasi." },
    ],
    pilot: 999_000,
    founding: 1_999_000,
  },
  {
    id: "aesthetic",
    label: "Klinik estetika",
    tag: "Aesthetic pack",
    tone: "#b04a5c",
    group: "core",
    badge: "Inti",
    desc: "Konten harus cantik sekaligus aman secara aturan iklan medis. Compliance gate bekerja sebelum Anda melihatnya.",
    customerNoun: "pasien",
    heroNoun: "klinik estetika",
    pillars: ["Edukasi treatment", "Hasil (berizin)", "Testimoni", "Behind the scene"],
    recallRules: ["Facial — 28 hari", "Laser — 42 hari", "Body treatment — 28 hari", "Kontrol pasca tindakan — 14 hari"],
    channels: "IG · TikTok · YouTube Shorts · Google Business · WA",
    forbidden: ["dijamin sembuh", "tanpa efek samping", "permanen", "termurah"],
    disclaimer: "Hasil dapat berbeda tiap individu. Konsultasi dulu dengan dokter kami.",
    complianceNote: "Klaim hasil dan before–after paling sensitif di sini — semua wajib izin + disclaimer.",
    pricing: [
      { name: "Starter", price: 1_499_000, desc: "Klinik yang baru mulai konsisten." },
      { name: "Growth", price: 3_999_000, desc: "Lead lebih rapi, pasien lama kembali.", popular: true },
      { name: "Pro", price: 7_999_000, desc: "Klinik estetika multi-lokasi." },
    ],
    pilot: 1_299_000,
    founding: 2_299_000,
  },
  {
    id: "salon",
    label: "Salon",
    tag: "Salon pack",
    tone: "#c4861c",
    group: "core",
    badge: "Inti",
    desc: "Volume tinggi, tiket kecil. Konsistensi konten dan pengingat booking yang menjaga slot tetap terisi.",
    customerNoun: "pelanggan",
    heroNoun: "salon",
    pillars: ["Tren gaya", "Portofolio", "Promo", "Slot tersedia"],
    recallRules: ["Hair color — 42 hari", "Creambath — 28 hari", "Potong — 35 hari", "Keratain — 21 hari"],
    channels: "IG · TikTok · Threads · Google Business · WA",
    forbidden: ["dijamin bagus", "termurah", "tanpa efek samping"],
    disclaimer: "Hasil dapat berbeda sesuai jenis dan kondisi rambut.",
    complianceNote: "Ringan. Fokus ke portofolio, tren, dan ketersediaan slot.",
    pricing: [
      { name: "Starter", price: 999_000, desc: "Salon yang mau konsisten dulu." },
      { name: "Growth", price: 2_499_000, desc: "Slot kosong terisi, pelanggan lama balik.", popular: true },
    ],
    pilot: 699_000,
    founding: 1_499_000,
  },
  {
    id: "hewan",
    label: "Klinik hewan & pet grooming",
    tag: "Pet pack",
    tone: "#3a6e8f",
    group: "rekomendasi",
    badge: "Rekomendasi #1 · skor 32",
    desc: "Vaksin tahunan, grooming 4–6 minggu, obat cacing 3 bulan — siklus recall paling jelas di antara semua vertical, dan aturan iklannya lebih ringan.",
    customerNoun: "pelanggan",
    heroNoun: "klinik hewan",
    pillars: ["Edukasi kesehatan hewan", "Tips grooming", "Behind the scene", "Cerita pasien (izin pemilik)", "Promo vaksin & grooming"],
    recallRules: [
      "Rabies — 365 hari",
      "DHPPi/FVRCP — 365 hari",
      "Grooming — 28–42 hari",
      "Kontrol pasca-operasi — 7–14 hari",
      "Obat cacing — 90 hari",
    ],
    channels: "IG · TikTok · Google Business · WA",
    forbidden: ["dijamin sembuh", "tanpa efek samping", "termurah"],
    disclaimer: "Konsultasikan kondisi hewan Anda dengan dokter hewan. Foto digunakan dengan izin pemilik.",
    complianceNote: "Iklan lebih ringan dari medis manusia, tetapi klaim pengobatan tetap dibatasi.",
    pricing: [
      { name: "Starter", price: 1_299_000, desc: "Klinik hewan atau grooming yang baru mulai konsisten." },
      { name: "Growth", price: 3_499_000, desc: "Vaksin due dan grooming kembali terjadwal.", popular: true },
      { name: "Pro", price: 6_999_000, desc: "Klinik hewan multi-cabang." },
    ],
    pilot: 899_000,
    founding: 1_999_000,
    score: 32,
    note: "Quick win berikutnya: software lokal (1-Vets) hanya mengurus operasional, belum ada yang mengurus konten, review, dan recall vaksin/grooming.",
  },
  {
    id: "fisio",
    label: "Klinik fisioterapi & rehab",
    tag: "Fisio pack",
    tone: "#2f7f6b",
    group: "rekomendasi",
    badge: "Rekomendasi #2 · skor 30",
    desc: "Pasien membeli paket 6–12 sesi. Sisa paket yang tidak terpakai adalah kebocoran terbesar — dan belum ada yang melacaknya.",
    customerNoun: "pasien",
    heroNoun: "klinik fisioterapi",
    pillars: ["Edukasi gerakan & postur", "Mitos cedera", "Kisah pemulihan (izin pasien)", "FAQ & tips latihan"],
    recallRules: [
      "Jadwal sesi — 2–3×/minggu",
      "Sisa paket belum terjadwal — 7 hari",
      "Evaluasi program — 14–30 hari",
      "Kontrol pemulihan — 1–3 bulan",
    ],
    channels: "IG · TikTok · YouTube Shorts · Google Business · WA",
    forbidden: ["sembuh total", "tanpa rasa sakit", "lebih cepat dari fisioterapi lain"],
    disclaimer: "Hasil pemulihan berbeda tiap pasien. Ikuti anjuran fisioterapis.",
    complianceNote: "Compliance medis sama seperti klinik; keunggulan justru di data sisa paket.",
    pricing: [
      { name: "Starter", price: 1_499_000, desc: "Praktik fisioterapi yang baru mulai konsisten." },
      { name: "Growth", price: 3_999_000, desc: "Sisa paket dilacak, sesi kembali terjadwal.", popular: true },
      { name: "Pro", price: 7_999_000, desc: "Klinik rehab multi-terapis / multi-lokasi." },
    ],
    pilot: 1_299_000,
    founding: 2_299_000,
    score: 30,
    note: "Tiket per sesi Rp 250–500 rb, paket bisa jutaan — recovered revenue paling tinggi di antara kandidat.",
  },
  {
    id: "bengkel",
    label: "Bengkel servis berkala",
    tag: "Bengkel pack",
    tone: "#5b6b73",
    group: "rekomendasi",
    badge: "Rekomendasi · skor 28",
    desc: "Pengingat servis adalah inti bisnis bengkel. Kami jaga pelanggan kembali sebelum masa servis lewat.",
    customerNoun: "pelanggan",
    heroNoun: "bengkel",
    pillars: ["Edukasi perawatan", "Before–after", "Tips hemat", "Promo paket servis", "FAQ"],
    recallRules: ["Servis berkala — 90–180 hari", "Ganti oli — 90 hari / 5.000 km", "Tune-up — 180 hari", "Aki & ban — 365 hari"],
    channels: "IG · TikTok · Google Business · WA",
    forbidden: ["termurah", "dijamin awet", "tanpa biaya tersembunyi"],
    disclaimer: "Estimasi biaya dapat berbeda tergantung kondisi kendaraan.",
    complianceNote: "Tone lebih santai, tanpa klaim medis. Harga tier lebih rendah.",
    pricing: [
      { name: "Starter", price: 899_000, desc: "Bengkel independen yang mau rutin posting." },
      { name: "Growth", price: 2_499_000, desc: "Servis berkala kembali terisi.", popular: true },
    ],
    pilot: 699_000,
    founding: 1_499_000,
    score: 28,
    note: "Tiket lebih kecil dari klinik, jadi kami pakai tier harga lebih ringan.",
  },
  {
    id: "barbershop",
    label: "Barbershop",
    tag: "Barber pack",
    tone: "#7a5c3e",
    group: "rekomendasi",
    badge: "Rekomendasi · volume play",
    desc: "Frekuensi tinggi (3–4 minggu), tiket kecil. Cocok untuk tier ringan dengan volume klien.",
    customerNoun: "pelanggan",
    heroNoun: "barbershop",
    pillars: ["Tren potongan", "Portofolio", "Before–after", "Promo & slot kosong"],
    recallRules: ["Potong rambut — 28 hari", "Cukur jenggot — 14 hari", "Treatment/scalp — 21 hari", "Reaktivasi pelanggan — 60 hari"],
    channels: "IG · TikTok · Google Business · WA",
    forbidden: ["termurah", "dijamin rapi"],
    disclaimer: "Hasil dapat berbeda sesuai jenis rambut dan bentuk wajah.",
    complianceNote: "Tier ringan: harga lebih rendah, onboarding mandiri, volume klien.",
    pricing: [
      { name: "Starter", price: 599_000, desc: "Barbershop yang mau konsisten posting." },
      { name: "Growth", price: 1_499_000, desc: "Kursi terisi di hari sepi.", popular: true },
    ],
    pilot: 499_000,
    founding: 999_000,
    score: 28,
    note: "Retainer Rp 3–5 jt sulit diterima; hanya layak sebagai tier ringan.",
  },
  {
    id: "spa",
    label: "Spa & massage",
    tag: "Spa pack",
    tone: "#7d6a9c",
    group: "rekomendasi",
    badge: "Rekomendasi · skor 27",
    desc: "Kunjungan ulang 2–4 minggu, tiket Rp 150–400 rb. Pack salon dengan pilar relaksasi dan paket member.",
    customerNoun: "pelanggan",
    heroNoun: "spa & massage",
    pillars: ["Edukasi relaksasi", "Behind the scene", "Paket & promo", "Testimoni"],
    recallRules: ["Massage — 28 hari", "Body scrub — 30 hari", "Facial — 28 hari", "Paket member — 30 hari"],
    channels: "IG · TikTok · Threads · Google Business · WA",
    forbidden: ["menyembuhkan penyakit", "dijamin awet muda", "termurah"],
    disclaimer: "Hasil dapat berbeda tiap individu. Bukan pengganti perawatan medis.",
    complianceNote: "Mirip salon. Untuk spa yang banyak walk-in, database pelanggan perlu dirapikan dulu.",
    pricing: [
      { name: "Starter", price: 999_000, desc: "Spa yang mau konsisten dulu." },
      { name: "Growth", price: 2_499_000, desc: "Tamu lama kembali, hari sepi terisi.", popular: true },
    ],
    pilot: 699_000,
    founding: 1_499_000,
    score: 27,
  },
  {
    id: "sangkal_putung",
    label: "Sangkal putung / terapi tradisional",
    tag: "Terapi tradisional pack",
    tone: "#a3572f",
    group: "diminta",
    badge: "Diminta · guardrail ketat",
    desc: "Permintaan pasar nyata di kota kecil dan kabupaten. Kami layani dengan guardrail paling ketat: tanpa klaim sembuh, tanpa before–after, hanya penyedia berizin.",
    customerNoun: "pasien",
    heroNoun: "praktik sangkal putung",
    pillars: ["Edukasi pasca terapi", "Profil & izin praktik", "Behind the scene", "FAQ & jadwal"],
    recallRules: [
      "Kontrol pasca tindakan — 14 hari",
      "Kontrol lanjutan — 28 hari",
      "Terapi pemeliharaan — 30 hari",
      "Reaktivasi cedera olahraga — 60 hari",
    ],
    channels: "IG · Facebook · Google Business · WA",
    forbidden: [
      "dijamin sembuh",
      "tanpa efek samping",
      "lebih cepat dari rumah sakit",
      "patah tulang langsung menyambung",
      "tanpa operasi",
    ],
    disclaimer:
      "Bukan pengganti perawatan medis. Hasil dapat berbeda tiap individu. Untuk cedera serius, konsultasikan dulu dengan tenaga medis.",
    complianceNote:
      "Risiko tinggi: hanya penyedia berizin/STPT, tanpa klaim medis, tanpa before–after, disclaimer medis di setiap konten.",
    pricing: [
      { name: "Starter", price: 899_000, desc: "Praktik tradisional berizin yang mau tertata online." },
      { name: "Growth", price: 2_299_000, desc: "Pasien lama kembali kontrol, jadwal lebih rapi.", popular: true },
    ],
    pilot: 699_000,
    founding: 1_499_000,
    note: "PRD v0.3 menyarankan menunda vertical ini 12 bulan karena risiko regulasi (STPT/Permenkes 1109/2007). Tetap tersedia sebagai pack terbatas — hanya untuk praktik berizin, tanpa klaim medis, tanpa before–after.",
  },
  {
    id: "bimbel",
    label: "Bimbel & les privat",
    tag: "Bimbel pack",
    tone: "#4f63a8",
    group: "diminta",
    badge: "Diminta · musiman",
    desc: "Musiman mengikuti tahun ajaran. Recall dipakai untuk evaluasi belajar, pengingat try out, dan perpanjangan paket — bukan kunjungan bulanan.",
    customerNoun: "siswa",
    heroNoun: "bimbel",
    pillars: ["Tips belajar", "Profil pengajar", "Kisah siswa (izin orang tua)", "Jadwal & try out"],
    recallRules: [
      "Evaluasi progres — 30 hari",
      "Pengingat try out — 14 hari",
      "Perpanjangan paket — 90 hari",
      "Kelas liburan — 60 hari",
    ],
    channels: "IG · TikTok · Facebook · Google Business · WA",
    forbidden: ["dijamin lulus", "nilai naik 100%", "pasti masuk sekolah favorit"],
    disclaimer: "Hasil belajar berbeda tiap siswa dan bergantung pada ketekunan serta dukungan orang tua.",
    complianceNote: "Musiman: konten dan promo mengikuti kalender sekolah. Klaim hasil ujian dibatasi.",
    pricing: [
      { name: "Starter", price: 899_000, desc: "Bimbel yang mau rapi di Google & media sosial." },
      { name: "Growth", price: 2_499_000, desc: "Orang tua lama kembali, pendaftaran lebih rapi.", popular: true },
    ],
    pilot: 699_000,
    founding: 1_499_000,
    note: "Riset internal memberi skor 20/35 — alur recall tidak sekuat klinik karena keputusan orang tua dan musiman. Cocok untuk paket konten + review + jadwal, recall sebagai tambahan. Untuk segmen kursus bahasa dengan intake bergulir (non-musiman), gunakan pack Kursus bahasa Inggris / Kampung Inggris.",
  },
  {
    id: "kursus_bahasa",
    label: "Kursus bahasa Inggris / Kampung Inggris",
    tag: "English course pack",
    tone: "#1f7a8c",
    group: "rekomendasi",
    badge: "Rekomendasi · non-musiman",
    desc: "Intake bergulir tiap bulan (batch 10 & 25), peserta datang dari luar kota untuk program 2 minggu–3 bulan. Recall dipakai untuk check-in, upsell level, referral, dan win-back alumni — bukan kunjungan bulanan.",
    customerNoun: "siswa",
    heroNoun: "kursus bahasa Inggris",
    pillars: ["Kisah alumni (izin peserta)", "Keseharian di kampung", "Info paket & jadwal batch", "FAQ biaya & akomodasi"],
    recallRules: [
      "Check-in awal — H+3",
      "Upsell level lanjutan — H-7 sebelum selesai",
      "Minta referral teman — H+7",
      "Win-back alumni — 60 hari",
    ],
    channels: "IG · TikTok · YouTube Shorts · Google Business · WA",
    forbidden: ["dijamin lancar dalam 1 bulan", "dijamin lulus TOEFL/IELTS", "pasti kerja di luar negeri", "termurah di Pare"],
    disclaimer:
      "Hasil belajar berbeda tiap siswa dan bergantung pada ketekunan serta kehadiran. Testimoni dipublikasikan dengan izin peserta (atau orang tua bila di bawah 18 tahun).",
    complianceNote:
      "Peserta bisa di bawah umur: testimoni wajib izin orang tua. Klaim skor TOEFL/IELTS dan janji pekerjaan dilarang. Puncak musim tetap ada (Des–Feb & Jun–Agu).",
    pricing: [
      { name: "Starter", price: 899_000, desc: "Lembaga kursus yang mau rapi di Google & media sosial." },
      { name: "Growth", price: 2_499_000, desc: "Alumni naik level dan referral tercatat.", popular: true },
    ],
    pilot: 699_000,
    founding: 1_499_000,
    score: 28,
    note: "Segmen kursus bahasa dengan intake bergulir (model Kampung Inggris Pare): permintaan sepanjang tahun, puncak hanya di libur sekolah (Des–Feb, Jun–Agu). Peserta memutuskan sendiri sehingga recall alumni dan referral lebih kuat daripada bimbel sekolah. Catatan: pasar terkonsentrasi di Pare, Kediri — masuk lewat kemitraan atau lembaga menengah.",
  },
];

export const VERTICAL_MAP: Record<VerticalId, VerticalPack> = Object.fromEntries(
  VERTICALS.map((v) => [v.id, v]),
) as Record<VerticalId, VerticalPack>;

export function getVertical(id: string): VerticalPack {
  return VERTICAL_MAP[id as VerticalId] ?? VERTICAL_MAP.dental;
}

export function verticalLabel(id: string): string {
  return getVertical(id).label;
}

export const CORE_VERTICALS = VERTICALS.filter((v) => v.group === "core");
export const OTHER_VERTICALS = VERTICALS.filter((v) => v.group !== "core");

export function pricingFrom(pack: VerticalPack): number {
  return Math.min(...pack.pricing.map((t) => t.price));
}

export function maxSetup(pack: VerticalPack): number {
  return pack.pricing.some((t) => t.name === "Pro") ? 2_500_000 : 1_500_000;
}

export function isVerticalId(value: string): value is VerticalId {
  return value in VERTICAL_MAP;
}
