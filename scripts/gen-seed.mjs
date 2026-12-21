// Generates migrations/0002_seed.sql — data demo Diurus untuk D1.
// Jalankan: npm run seed:gen
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const TODAY = "2026-12-21";
const PASSWORD = "diurus123";
const SALT = "diurus2026";

function hashPassword(password) {
  return `sha256$${SALT}$${createHash("sha256").update(`${SALT}:${password}`).digest("hex")}`;
}

function q(v) {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  return "'" + String(v).replace(/'/g, "''") + "'";
}

function insertSql(table, row) {
  const cols = Object.keys(row);
  return `INSERT OR REPLACE INTO ${table} (${cols.join(", ")}) VALUES (${cols.map((c) => q(row[c])).join(", ")});`;
}

// ---------------------------------------------------------------- clients
const clients = [
  {
    id: "senyum-sehat", name: "Klinik Gigi Senyum Sehat", vertical: "dental", city: "Bandung", tier: "Growth", stage: "Founding", health: "green",
    mrr: 1_999_000, since: "2026-10-05", contact_name: "drg. Adinda Prameswari", contact_role: "Pemilik & dokter", branches: 1, patients: 640, tone: "#0f6b5c",
    note: "Founding Clinic · pilot Oktober, lanjut 6 bulan. Raw video rutin dikirim tiap tanggal 20.",
    content_published: 18, content_target: 20, new_reviews: 14, rating: 4.8, wa_clicks: 212, recall_booked: 23, recall_attended: 19, recovered: 9_200_000, ala: 61,
    recall_due: 84, recall_contacted: 71, recall_replied: 31,
  },
  {
    id: "lumiere", name: "Klinik Estetika Lumiere", vertical: "aesthetic", city: "Bandung", tier: "Pro", stage: "Active", health: "green",
    mrr: 7_999_000, since: "2026-09-12", contact_name: "Maya Kusuma", contact_role: "Manajer klinik", branches: 2, patients: 480, tone: "#b04a5c",
    note: "2 cabang · recall multi-cabang aktif. Laporan 2 mingguan tiap Senin.",
    content_published: 28, content_target: 30, new_reviews: 22, rating: 4.9, wa_clicks: 341, recall_booked: 17, recall_attended: 14, recovered: 13_600_000, ala: 78,
    recall_due: 61, recall_contacted: 52, recall_replied: 24,
  },
  {
    id: "aure", name: "Salon Auré", vertical: "salon", city: "Bandung", tier: "Growth", stage: "Active", health: "amber",
    mrr: 2_499_000, since: "2026-10-20", contact_name: "Rina Herlina", contact_role: "Pemilik", branches: 1, patients: 520, tone: "#c4861c",
    note: "Raw video bulan ini belum dikirim (batas H-3). Sudah diingatkan 2x via WA.",
    content_published: 14, content_target: 20, new_reviews: 9, rating: 4.7, wa_clicks: 143, recall_booked: 19, recall_attended: 16, recovered: 2_850_000, ala: 45,
    recall_due: 72, recall_contacted: 60, recall_replied: 22,
  },
  {
    id: "bumi-dental", name: "Klinik Gigi Bumi Dental", vertical: "dental", city: "Bandung", tier: "Starter", stage: "Active", health: "green",
    mrr: 1_299_000, since: "2026-11-03", contact_name: "drg. Bagas Wirawan", contact_role: "Pemilik", branches: 1, patients: 380, tone: "#3a6e8f",
    note: "Starter · belum termasuk recall. Kandidat upgrade Growth di bulan ke-3.",
    content_published: 12, content_target: 12, new_reviews: 7, rating: 4.6, wa_clicks: 96, recall_booked: 0, recall_attended: 0, recovered: 0, ala: 25,
    recall_due: 0, recall_contacted: 0, recall_replied: 0,
  },
  {
    id: "cendana", name: "Klinik Gigi Cendana", vertical: "dental", city: "Bandung", tier: "Pilot", stage: "Pilot", health: "amber",
    mrr: 999_000, since: "2026-12-08", contact_name: "drg. Citra Lestari", contact_role: "Pemilik", branches: 1, patients: 290, tone: "#6f62a8",
    note: "Pilot 30 hari · hari ke-13. Review request baru mulai jalan, daftar 290 kontak.",
    content_published: 6, content_target: 12, new_reviews: 3, rating: 4.5, wa_clicks: 38, recall_booked: 4, recall_attended: 3, recovered: 1_200_000, ala: 13,
    recall_due: 28, recall_contacted: 20, recall_replied: 8,
  },
  {
    id: "vela", name: "Klinik Estetika Vela", vertical: "aesthetic", city: "Bandung", tier: "Growth", stage: "Active", health: "red",
    mrr: 3_999_000, since: "2026-11-10", contact_name: "Dewi Anggraini", contact_role: "Marketing", branches: 1, patients: 310, tone: "#b8553f",
    note: "Risiko churn: approval klien > 4 hari, raw video tidak dikirim. Perlu panggilan founder.",
    content_published: 9, content_target: 20, new_reviews: 5, rating: 4.4, wa_clicks: 71, recall_booked: 7, recall_attended: 5, recovered: 3_000_000, ala: 27,
    recall_due: 44, recall_contacted: 36, recall_replied: 12,
  },
  {
    id: "amanah", name: "Klinik Gigi Amanah", vertical: "dental", city: "Cimahi", tier: "Pilot", stage: "Lighthouse", health: "green",
    mrr: 0, since: "2026-12-01", contact_name: "drg. Fajar Nugraha", contact_role: "Pemilik", branches: 1, patients: 410, tone: "#2f7f6b",
    note: "Lighthouse Pilot (gratis) · syarat: testimoni video, studi kasus, 2 referral.",
    content_published: 8, content_target: 12, new_reviews: 6, rating: 4.6, wa_clicks: 55, recall_booked: 5, recall_attended: 4, recovered: 1_600_000, ala: 19,
    recall_due: 36, recall_contacted: 30, recall_replied: 10,
  },
  {
    id: "rapi", name: "Salon Rapi", vertical: "salon", city: "Bandung", tier: "Starter", stage: "Active", health: "green",
    mrr: 999_000, since: "2026-11-25", contact_name: "Sinta Marlina", contact_role: "Pemilik", branches: 1, patients: 240, tone: "#8f7a5c",
    note: "Starter · konten + Google Business. Belum ada lead inbox.",
    content_published: 11, content_target: 12, new_reviews: 4, rating: 4.8, wa_clicks: 62, recall_booked: 0, recall_attended: 0, recovered: 0, ala: 19,
    recall_due: 0, recall_contacted: 0, recall_replied: 0,
  },
  // ---- vertical baru
  {
    id: "paw-care", name: "Klinik Hewan PawCare", vertical: "hewan", city: "Bandung", tier: "Growth", stage: "Active", health: "green",
    mrr: 3_499_000, since: "2026-10-15", contact_name: "drh. Nadia Putri", contact_role: "Pemilik & dokter hewan", branches: 1, patients: 520, tone: "#3a6e8f",
    note: "Growth · recall vaksin & grooming jalan. Raw video dikirim tim klinik tiap Senin.",
    content_published: 19, content_target: 20, new_reviews: 16, rating: 4.9, wa_clicks: 188, recall_booked: 27, recall_attended: 22, recovered: 5_850_000, ala: 62,
    recall_due: 96, recall_contacted: 88, recall_replied: 41,
  },
  {
    id: "fisio-mandiri", name: "Klinik Fisioterapi Mandiri", vertical: "fisio", city: "Bandung", tier: "Growth", stage: "Active", health: "green",
    mrr: 3_999_000, since: "2026-10-02", contact_name: "Raka Pratama", contact_role: "Pemilik & fisioterapis", branches: 1, patients: 210, tone: "#2f7f6b",
    note: "Growth · recall sisa paket aktif: 14 pasien punya sisa sesi belum terjadwal.",
    content_published: 17, content_target: 20, new_reviews: 11, rating: 4.8, wa_clicks: 154, recall_booked: 18, recall_attended: 15, recovered: 9_750_000, ala: 58,
    recall_due: 54, recall_contacted: 46, recall_replied: 22,
  },
  {
    id: "bengkel-jaya", name: "Bengkel Jaya Motor", vertical: "bengkel", city: "Bandung", tier: "Growth", stage: "Active", health: "amber",
    mrr: 2_499_000, since: "2026-11-08", contact_name: "Asep Sunandar", contact_role: "Pemilik", branches: 1, patients: 430, tone: "#5b6b73",
    note: "Perlu perhatian: pengingat servis jalan, tapi raw video before–after bulan ini belum dikirim.",
    content_published: 12, content_target: 20, new_reviews: 8, rating: 4.6, wa_clicks: 102, recall_booked: 21, recall_attended: 16, recovered: 3_150_000, ala: 41,
    recall_due: 88, recall_contacted: 70, recall_replied: 30,
  },
  {
    id: "barber-kapten", name: "Barbershop Kapten", vertical: "barbershop", city: "Bandung", tier: "Growth", stage: "Active", health: "green",
    mrr: 1_499_000, since: "2026-11-18", contact_name: "Rizky Ramadhan", contact_role: "Pemilik", branches: 1, patients: 380, tone: "#7a5c3e",
    note: "Tier ringan volume: reel potongan + pengingat 28 hari. Onboarding mandiri.",
    content_published: 13, content_target: 20, new_reviews: 12, rating: 4.9, wa_clicks: 167, recall_booked: 29, recall_attended: 24, recovered: 1_680_000, ala: 47,
    recall_due: 140, recall_contacted: 122, recall_replied: 58,
  },
  {
    id: "segar-spa", name: "Spa Segar Ayu", vertical: "spa", city: "Bandung", tier: "Starter", stage: "Active", health: "green",
    mrr: 999_000, since: "2026-11-22", contact_name: "Ayu Lestari", contact_role: "Pemilik", branches: 1, patients: 260, tone: "#7d6a9c",
    note: "Starter · konten + Google Business. Kandidat upgrade Growth di bulan ke-3 (recall baru).",
    content_published: 10, content_target: 12, new_reviews: 5, rating: 4.7, wa_clicks: 58, recall_booked: 0, recall_attended: 0, recovered: 0, ala: 17,
    recall_due: 0, recall_contacted: 0, recall_replied: 0,
  },
  {
    id: "pak-karto", name: "Sangkal Putung Pak Karto", vertical: "sangkal_putung", city: "Bandung", tier: "Pilot", stage: "Pilot", health: "amber",
    mrr: 699_000, since: "2026-12-10", contact_name: "Bapak Karto Wijaya", contact_role: "Pemilik & terapis", branches: 1, patients: 240, tone: "#a3572f",
    note: "Pilot 30 hari (hari ke-12) · guardrail ketat: izin praktik sedang dilengkapi, konten tanpa klaim medis dan tanpa before–after.",
    content_published: 4, content_target: 12, new_reviews: 3, rating: 4.5, wa_clicks: 33, recall_booked: 5, recall_attended: 4, recovered: 1_000_000, ala: 11,
    recall_due: 30, recall_contacted: 22, recall_replied: 9,
  },
  {
    id: "bimbel-cerdas", name: "Bimbel Cerdas Nusantara", vertical: "bimbel", city: "Bandung", tier: "Growth", stage: "Active", health: "green",
    mrr: 2_499_000, since: "2026-11-05", contact_name: "Ratna Sari", contact_role: "Kepala cabang", branches: 1, patients: 180, tone: "#4f63a8",
    note: "Musiman: konten try out dan pendaftaran semester genap jadi fokus Desember–Januari.",
    content_published: 15, content_target: 20, new_reviews: 6, rating: 4.7, wa_clicks: 74, recall_booked: 9, recall_attended: 7, recovered: 2_700_000, ala: 33,
    recall_due: 48, recall_contacted: 40, recall_replied: 15,
  },
  {
    id: "english-camp", name: "English Camp Pare Bintang", vertical: "kursus_bahasa", city: "Kediri", tier: "Growth", stage: "Active", health: "green",
    mrr: 2_499_000, since: "2026-10-28", contact_name: "Ilham Maulana", contact_role: "Pemilik & direktur", branches: 1, patients: 140, tone: "#1f7a8c",
    note: "Non-musiman: batch masuk tiap tanggal 10 & 25. Fokus Desember–Januari: alumni naik level dan referral teman sekamar.",
    content_published: 16, content_target: 20, new_reviews: 9, rating: 4.8, wa_clicks: 131, recall_booked: 14, recall_attended: 11, recovered: 9_300_000, ala: 38,
    recall_due: 52, recall_contacted: 47, recall_replied: 23,
  },
];

// ---------------------------------------------------------------- users
const users = [
  { id: "u-ops", email: "qomar@diurus.id", name: "Qomar", role: "ops", client_id: null, password_hash: hashPassword(PASSWORD), created_at: TODAY },
  ...clients.map((c) => ({
    id: `u-${c.id}`,
    email: `${c.id}@klien.diurus.id`,
    name: c.contact_name,
    role: "client",
    client_id: c.id,
    password_hash: hashPassword(PASSWORD),
    created_at: TODAY,
  })),
];

// ---------------------------------------------------------------- content
function c(id, clientId, title, pillar, format, channels, status, date, caption, opts = {}) {
  return {
    id,
    client_id: clientId,
    title,
    pillar,
    format,
    channels: JSON.stringify(channels),
    status,
    date,
    caption,
    compliance: opts.disclaimer ? "disclaimer" : "ok",
    raw_video: opts.raw ? 1 : 0,
    feedback: opts.feedback ?? null,
    reminded: 0,
  };
}

const content = [
  // senyum-sehat
  c("ss-1", "senyum-sehat", "Scaling 6 bulanan: 4 tanda Anda perlu kontrol", "Edukasi", "Carousel", ["Instagram", "Facebook"], "approval", "2026-12-23",
    "Karang gigi tidak selalu terlihat, tapi efeknya bisa terasa: gusi mudah berdarah, napas berubah, dan gigi terasa tidak nyaman. Scaling 6 bulanan membantu membersihkan area yang tidak terjangkau sikat gigi.\n\nSimpan postingan ini dan cek 4 tanda di slide terakhir. Mau jadwalkan scaling? Klik tautan di bio."),
  c("ss-2", "senyum-sehat", "Di balik ruang scaling: persiapan sebelum pasien datang", "Behind the scene", "Reel", ["Instagram", "TikTok"], "approval", "2026-12-24",
    "Sebelum pasien pertama datang, ruang scaling disiapkan dulu: alat steril, kursi, dan semua yang tidak terlihat di balik pintu.\n\nVideo dari tim klinik, diedit oleh Diurus. Klik tautan di bio untuk jadwal kontrol.", { raw: true }),
  c("ss-3", "senyum-sehat", "Kisah Rani setelah kontrol behel rutin", "Testimoni", "Reel", ["Instagram"], "approval", "2026-12-26",
    "Rani rutin kontrol behel tiap 4 minggu. Baginya, kontrol bukan sekadar mengganti karet, tapi memastikan gigi bergerak sesuai rencana.\n\nHasil dapat berbeda tiap individu. Foto/video digunakan dengan izin pasien.", { raw: true, disclaimer: true }),
  c("ss-4", "senyum-sehat", "Kontrol behel tiap 4 minggu, kenapa penting?", "Edukasi", "Carousel", ["Instagram", "Facebook"], "scheduled", "2026-12-27",
    "Behel bergerak bertahap. Tanpa kontrol rutin, arah gigi bisa meleset dan waktu perawatan makin panjang.\n\nTanya jadwal kontrol di tautan bio."),
  c("ss-5", "senyum-sehat", "Jadwal dokter minggu ini", "FAQ & jadwal", "Story", ["Instagram", "Google Business"], "scheduled", "2026-12-22",
    "Jadwal praktek 22–28 Desember: Senin–Jumat 09.00–20.00, Sabtu 09.00–15.00. Minggu tutup.\n\nBooking via WhatsApp."),
  c("ss-6", "senyum-sehat", "Tambal gigi tanpa drama: yang perlu Anda tahu", "Edukasi", "Single", ["Instagram", "Facebook"], "published", "2026-12-18",
    "Tambal gigi tidak harus menakutkan. Ini yang terjadi saat Anda duduk di kursi."),
  c("ss-7", "senyum-sehat", "Promo scaling + polishing Desember", "Promo", "Carousel", ["Instagram", "Google Business"], "published", "2026-12-15",
    "Paket scaling + polishing berlaku sampai 31 Desember. Syarat dan ketentuan berlaku."),
  c("ss-8", "senyum-sehat", "3 kebiasaan kecil yang bikin gigi lebih awet", "Edukasi", "Reel", ["Instagram", "TikTok"], "published", "2026-12-12",
    "Sikat 2 menit, benang gigi, dan air putih setelah makan. Sederhana, sering dilupakan.", { raw: true }),
  c("ss-9", "senyum-sehat", "Kapan anak perlu periksa gigi pertama kali?", "Edukasi", "Carousel", ["Instagram"], "review", "2026-12-28",
    "Gigi susu pertama muncul? Saatnya kenalkan ke dokter gigi, bukan menunggu sakit.", { feedback: "Tambah satu slide tentang biaya konsultasi anak." }),
  c("ss-10", "senyum-sehat", "Mitos vs fakta: whitening merusak enamel?", "Edukasi", "Reel", ["Instagram", "TikTok"], "draft", "2026-12-30",
    "Whitening yang dilakukan dengan evaluasi dokter aman untuk enamel. Ini penjelasannya."),
  // lumiere
  c("lu-1", "lumiere", "Glow treatment Q1: pilih sesuai kulitmu", "Promo", "Carousel", ["Instagram", "TikTok"], "approval", "2026-12-23",
    "Kulit kering, kusam, atau sensitif? Ada treatment yang berbeda untuk tiap kondisi.\n\nHasil dapat berbeda tiap individu. Konsultasi dulu dengan dokter kami.", { disclaimer: true }),
  c("lu-2", "lumiere", "Konsultasi kulit gratis 15 menit", "Promo", "Story", ["Instagram", "Google Business"], "scheduled", "2026-12-22",
    "Konsultasi gratis 15 menit setiap Rabu & Sabtu, kuota 6 orang per hari."),
  c("lu-3", "lumiere", "Kandungan niacinamide: siapa yang cocok?", "Edukasi", "Carousel", ["Instagram", "Facebook"], "published", "2026-12-17",
    "Niacinamide membantu menjaga skin barrier. Tapi tidak semua kulit cocok di awal."),
  c("lu-4", "lumiere", "Liputan pelanggan: perawatan pertama", "Behind the scene", "Reel", ["Instagram", "TikTok"], "published", "2026-12-14",
    "Suasana ruang treatment sebelum jam buka. Tim klinik merekam, Diurus mengedit.", { raw: true }),
  c("lu-5", "lumiere", "Kesalahan skincare setelah treatment", "Edukasi", "Carousel", ["Instagram"], "review", "2026-12-29",
    "Setelah treatment, kulit butuh perlakuan khusus. Hindari 3 hal ini dulu."),
  // aure
  c("au-1", "aure", "5 model rambut yang bikin wajah lebih tirus", "Tren", "Carousel", ["Instagram", "TikTok"], "review", "2026-12-27",
    "Model rambut yang tepat bisa mengubah proporsi wajah. Ini 5 favorit kami bulan ini."),
  c("au-2", "aure", "Hair color yang aman untuk rambut diwarnai", "Edukasi", "Reel", ["Instagram", "TikTok"], "draft", "2026-12-31",
    "Rambut sudah diwarnai berkali-kali? Ini cara memilih warna tanpa merusak tekstur.", { raw: true }),
  c("au-3", "aure", "Slot kosong minggu ini", "Promo", "Story", ["Instagram", "Google Business"], "scheduled", "2026-12-22",
    "Ada slot kosong Selasa & Kamis. Booking via WhatsApp sebelum penuh."),
  c("au-4", "aure", "Rapi setelah libur: promo potong + mask", "Promo", "Carousel", ["Instagram"], "published", "2026-12-16",
    "Kembali rapi setelah libur. Paket potong + mask berlaku sampai 30 Desember."),
  // bumi-dental
  c("bd-1", "bumi-dental", "Gigi sensitif: penyebab yang sering salah duga", "Edukasi", "Carousel", ["Instagram", "Facebook"], "review", "2026-12-26",
    "Gigi sensitif bukan hanya karena gigi berlubang. Ini 4 penyebab lain."),
  c("bd-2", "bumi-dental", "Jadwal praktek akhir tahun", "FAQ & jadwal", "Single", ["Instagram", "Google Business"], "scheduled", "2026-12-24",
    "Kami buka 24 & 26 Desember, tutup 25 Desember. Booking lebih awal ya."),
  c("bd-3", "bumi-dental", "Behel lepas? Ini yang perlu dicek", "Edukasi", "Reel", ["Instagram"], "published", "2026-12-13",
    "Setelah behel lepas, gigi masih bisa bergeser. Ini yang perlu dijaga.", { raw: true }),
  c("bd-4", "bumi-dental", "Promo kontrol akhir tahun", "Promo", "Single", ["Instagram"], "draft", "2026-12-30",
    "Kontrol gigi akhir tahun dengan harga khusus. Kuota terbatas."),
  // cendana
  c("cd-1", "cendana", "Kontrol behel: jadwal 4 mingguan", "Edukasi", "Carousel", ["Instagram"], "approval", "2026-12-23",
    "Kontrol behel tiap 4 minggu membantu dokter menyesuaikan tekanan kawat."),
  c("cd-2", "cendana", "Pertama kali scaling? Ini prosesnya", "Edukasi", "Reel", ["Instagram", "TikTok"], "published", "2026-12-11",
    "Dari pendaftaran sampai selesai, ini yang terjadi saat scaling pertama kali.", { raw: true }),
  // vela
  c("ve-1", "vela", "Konsultasi gratis: kenali treatment yang cocok", "Promo", "Carousel", ["Instagram"], "review", "2026-12-28",
    "Bingung pilih treatment? Konsultasi gratis 15 menit setiap Senin."),
  c("ve-2", "vela", "Testimoni pelanggan Vela", "Testimoni", "Reel", ["Instagram"], "approval", "2026-12-25",
    "Pengalaman Nisa setelah 3 kali perawatan.\n\nHasil dapat berbeda tiap individu. Video digunakan dengan izin pelanggan.", { raw: true, disclaimer: true }),
  c("ve-3", "vela", "Kulit kusam setelah begadang", "Edukasi", "Single", ["Instagram"], "published", "2026-12-12",
    "Kurang tidur memengaruhi kulit. Ini yang bisa dilakukan tanpa treatment mahal."),
  // amanah
  c("am-1", "amanah", "Jadwal buka 25–31 Desember", "FAQ & jadwal", "Single", ["Instagram", "Google Business"], "scheduled", "2026-12-22",
    "Kami buka seperti biasa 25–31 Desember. Booking via WhatsApp."),
  c("am-2", "amanah", "Sikat gigi 2 menit: cara yang benar", "Edukasi", "Reel", ["Instagram", "TikTok"], "published", "2026-12-10",
    "Dua menit, dua kali sehari. Tapi tekniknya sering terlewat.", { raw: true }),
  c("am-3", "amanah", "Kisah pasien: behel 2 tahun", "Testimoni", "Reel", ["Instagram"], "draft", "2027-01-02",
    "Perjalanan 2 tahun kontrol behel.\n\nHasil dapat berbeda tiap individu. Video digunakan dengan izin pasien.", { raw: true, disclaimer: true }),
  // rapi
  c("ra-1", "rapi", "Promo cuci + mask Desember", "Promo", "Single", ["Instagram"], "scheduled", "2026-12-23",
    "Cuci + mask rambut dengan harga khusus sampai 31 Desember."),
  c("ra-2", "rapi", "Warna rambut 2027: prediksi", "Tren", "Carousel", ["Instagram", "TikTok"], "published", "2026-12-14",
    "Warna earthy dan shimmer bakal ramai tahun depan. Ini yang cocok untuk kulit hangat."),
  c("ra-3", "rapi", "Tips rambut kering", "Edukasi", "Carousel", ["Instagram"], "review", "2026-12-28",
    "Rambut kering bukan hanya butuh masker. Ini 3 kebiasaan yang membantu."),
  // paw-care (klinik hewan)
  c("pc-1", "paw-care", "Vaksin rabies tahunan: kapan jadwalnya?", "Edukasi", "Carousel", ["Instagram", "Facebook"], "approval", "2026-12-23",
    "Rabies bisa dicegah dengan vaksinasi rutin setiap tahun. Cek buku vaksin anabul Anda, lalu jadwalkan ulang bila sudah lewat 11 bulan.\n\nKonsultasikan kondisi hewan Anda dengan dokter hewan."),
  c("pc-2", "paw-care", "Momen lucu pelanggan grooming hari ini", "Behind the scene", "Reel", ["Instagram", "TikTok"], "scheduled", "2026-12-27",
    "Satu sore di ruang grooming: ada yang anteng, ada yang kabur. Tim klinik merekam, Diurus mengedit.\n\nFoto digunakan dengan izin pemilik.", { raw: true }),
  c("pc-3", "paw-care", "Kucing takut ke dokter hewan? Ini tipsnya", "Edukasi", "Reel", ["Instagram"], "published", "2026-12-14",
    "Bawa kandang yang nyaman, selimuti dengan kain, dan hindari memberi makan berat sebelum vaksin. Langkah kecil yang membuat kunjungan lebih tenang.", { raw: true }),
  c("pc-4", "paw-care", "Paket grooming + vaksin Desember", "Promo", "Single", ["Instagram", "Google Business"], "published", "2026-12-10",
    "Paket grooming + vaksin rabies berlaku sampai 31 Desember. Kuota harian terbatas."),
  c("pc-5", "paw-care", "Kisah Si Mochi setelah kontrol rutin", "Testimoni", "Reel", ["Instagram"], "draft", "2027-01-03",
    "Mochi kembali aktif setelah kontrol dan obat cacing rutin.\n\nKonsultasikan kondisi hewan Anda dengan dokter hewan. Video digunakan dengan izin pemilik.", { raw: true, disclaimer: true }),
  // fisio-mandiri
  c("fs-1", "fisio-mandiri", "Sisa paket fisioterapi belum terpakai? Ini yang perlu diketahui", "Edukasi", "Carousel", ["Instagram", "Facebook"], "approval", "2026-12-23",
    "Paket 8 sesi yang berhenti di sesi ke-5 tidak akan memberi hasil penuh. Jadwalkan ulang sisa sesi sebelum otot kembali kaku.\n\nHasil pemulihan berbeda tiap pasien. Ikuti anjuran fisioterapis."),
  c("fs-2", "fisio-mandiri", "3 peregangan untuk pekerja kantoran", "Edukasi", "Reel", ["Instagram", "TikTok"], "scheduled", "2026-12-26",
    "Duduk 8 jam sehari bikin otot leher dan punggung kaku. Ini 3 peregangan 60 detik yang bisa dilakukan di meja kerja.\n\nHentikan bila terasa nyeri tajam.", { raw: true }),
  c("fs-3", "fisio-mandiri", "Kisah pemulihan Pak Andi setelah cedera lutut", "Testimoni", "Reel", ["Instagram"], "published", "2026-12-12",
    "Delapan minggu program, dari sulit menaiki tangga sampai kembali bersepeda.\n\nHasil pemulihan berbeda tiap pasien. Ikuti anjuran fisioterapis. Video digunakan dengan izin pasien.", { raw: true, disclaimer: true }),
  c("fs-4", "fisio-mandiri", "Mitos: fisioterapi hanya untuk pasca operasi", "Edukasi", "Carousel", ["Instagram"], "review", "2026-12-29",
    "Fisioterapi juga membantu nyeri punggung, cedera olahraga, dan postur kerja. Ini 4 kondisi yang sering tertangani."),
  // bengkel-jaya
  c("bj-1", "bengkel-jaya", "Tanda aki mobil mulai lemah", "Edukasi", "Carousel", ["Instagram", "Facebook"], "approval", "2026-12-24",
    "Lampu redup saat idle, starter berat di pagi hari, dan jendela naik lebih lambat. Tiga tanda aki perlu dicek.\n\nEstimasi biaya dapat berbeda tergantung kondisi kendaraan."),
  c("bj-2", "bengkel-jaya", "Servis berkala 10.000 km: apa saja yang dicek?", "Edukasi", "Reel", ["Instagram", "TikTok"], "published", "2026-12-11",
    "Oli mesin, filter udara, filter kabin, minyak rem, sampai kondisi ban. Ini urutan pengecekan yang kami lakukan.", { raw: true }),
  c("bj-3", "bengkel-jaya", "Promo paket ganti oli Desember", "Promo", "Single", ["Instagram", "Google Business"], "scheduled", "2026-12-22",
    "Paket ganti oli + cek 15 titik berlaku sampai 31 Desember. Booking via WhatsApp."),
  // barber-kapten
  c("bk-1", "barber-kapten", "Model rambut pria 2027: potong apa ya?", "Tren", "Carousel", ["Instagram", "TikTok"], "approval", "2026-12-23",
    "Textured crop, low fade, dan curtain masih jadi favorit tahun depan. Pilih sesuai bentuk wajah dan gaya harian.\n\nHasil dapat berbeda sesuai jenis rambut dan bentuk wajah."),
  c("bk-2", "barber-kapten", "Behind the scene: 30 menit di kursi Kapten", "Behind the scene", "Reel", ["Instagram"], "published", "2026-12-13",
    "Dari konsultasi model sampai finishing pomade. Tim barbershop merekam, Diurus mengedit.", { raw: true }),
  c("bk-3", "barber-kapten", "Slot kosong Selasa–Kamis minggu ini", "Promo", "Story", ["Instagram", "Google Business"], "scheduled", "2026-12-22",
    "Ada slot kosong Selasa sampai Kamis. Booking via WhatsApp sebelum penuh."),
  // segar-spa
  c("sg-1", "segar-spa", "Spa sebelum atau sesudah mandi? Ini urutannya", "Edukasi", "Carousel", ["Instagram", "Facebook"], "scheduled", "2026-12-25",
    "Mandi air hangat dulu membantu otot rileks, lalu body scrub dan massage. Ini urutan yang biasa kami sarankan.\n\nHasil dapat berbeda tiap individu. Bukan pengganti perawatan medis."),
  c("sg-2", "segar-spa", "Paket relaksasi 90 menit untuk akhir pekan", "Promo", "Single", ["Instagram"], "published", "2026-12-15",
    "Paket massage + body scrub 90 menit dengan harga khusus akhir pekan. Kuota terbatas."),
  c("sg-3", "segar-spa", "Suasana ruang treatment sebelum tamu datang", "Behind the scene", "Reel", ["Instagram", "TikTok"], "review", "2026-12-28",
    "Lampu, aroma, dan handuk hangat disiapkan sebelum tamu pertama datang. Tim spa merekam, Diurus mengedit.", { raw: true }),
  // pak-karto (sangkal putung) — semua konten wajib disclaimer
  c("pk-1", "pak-karto", "Apa itu sangkal putung? Penjelasan jujur tanpa klaim berlebihan", "Edukasi", "Carousel", ["Instagram", "Facebook"], "approval", "2026-12-24",
    "Sangkal putung adalah terapi tradisional untuk membantu kenyamanan gerak setelah cedera ringan. Kami tidak mendiagnosis dan tidak menggantikan perawatan medis.\n\nBukan pengganti perawatan medis. Hasil dapat berbeda tiap individu. Untuk cedera serius, konsultasikan dulu dengan tenaga medis.", { disclaimer: true }),
  c("pk-2", "pak-karto", "Jadwal praktik akhir tahun", "FAQ & jadwal", "Single", ["Instagram", "Google Business"], "scheduled", "2026-12-22",
    "Praktik buka Senin–Sabtu 08.00–17.00, tutup 25 Desember. Untuk cedera berat, hubungi fasilitas medis terdekat lebih dulu."),
  c("pk-3", "pak-karto", "Kapan cedera sebaiknya ke fasilitas medis dulu?", "Edukasi", "Single", ["Instagram", "Facebook"], "review", "2026-12-29",
    "Bengkak berat, nyeri tajam, atau tidak bisa menopang berat badan? Periksa ke fasilitas medis dulu sebelum terapi tradisional.\n\nBukan pengganti perawatan medis.", { disclaimer: true }),
  c("pk-4", "pak-karto", "Kisah Pak Slamet kembali latihan ringan", "Testimoni", "Reel", ["Instagram"], "draft", "2027-01-04",
    "Setelah kontrol rutin, Pak Slamet kembali berjalan pagi tanpa tergesa.\n\nBukan pengganti perawatan medis. Hasil dapat berbeda tiap individu. Video digunakan dengan izin pasien.", { raw: true, disclaimer: true }),
  // bimbel-cerdas
  c("bc-1", "bimbel-cerdas", "Jadwal try out akbar Januari", "FAQ & jadwal", "Single", ["Instagram", "Facebook", "Google Business"], "approval", "2026-12-23",
    "Try out akbar semester genap digelar 10–12 Januari. Kuota 120 siswa, pendaftaran dibuka sampai 5 Januari."),
  c("bc-2", "bimbel-cerdas", "5 kebiasaan belajar yang efektif untuk siswa SMA", "Edukasi", "Carousel", ["Instagram", "TikTok"], "published", "2026-12-14",
    "Belajar 45 menit lalu istirahat 10 menit, kerjakan soal sebelum membaca ulang, dan tidur cukup. Sederhana tapi sering dilewatkan."),
  c("bc-3", "bimbel-cerdas", "Kisah Nadia: dari remedial ke nilai 90", "Testimoni", "Reel", ["Instagram"], "published", "2026-12-09",
    "Tiga bulan les dua kali seminggu, Nadia akhirnya lolos remedial matematika.\n\nHasil belajar berbeda tiap siswa dan bergantung pada ketekunan serta dukungan orang tua. Video digunakan dengan izin orang tua.", { raw: true, disclaimer: true }),
  c("bc-4", "bimbel-cerdas", "Promo pendaftaran semester genap", "Promo", "Single", ["Instagram", "Google Business"], "scheduled", "2026-12-27",
    "Daftar sebelum 5 Januari dan dapatkan potongan biaya pendaftaran untuk kelas semester genap."),
  // english-camp (kursus bahasa, intake bergulir)
  c("ec-1", "english-camp", "Batch 10 Januari: masih ada 8 kursi", "Info paket & jadwal batch", "Single", ["Instagram", "Google Business", "Facebook"], "approval", "2026-12-22",
    "Batch 10 Januari dibuka untuk level Basic, Intermediate, dan Speaking. Paket 2 minggu–3 bulan, bisa pilih asrama atau kos.\n\nKursi terbatas 8 orang per kelas. Chat WA untuk jadwal placement test."),
  c("ec-2", "english-camp", "Satu hari di English Camp: dari sarapan sampai speaking malam", "Keseharian di kampung", "Reel", ["Instagram", "TikTok"], "published", "2026-12-15",
    "Pagi grammar, siang speaking, malam English area. Video dari tim kampung, diedit Diurus.", { raw: true }),
  c("ec-3", "english-camp", "Kisah Dinda: 6 minggu yang mengubah cara dia ngobrol", "Kisah alumni (izin peserta)", "Reel", ["Instagram", "YouTube Shorts"], "published", "2026-12-10",
    "Dinda datang dengan kosakata pas-pasan. Enam minggu kemudian dia memimpin diskusi kelompok.\n\nHasil belajar berbeda tiap siswa dan bergantung pada ketekunan serta kehadiran. Video digunakan dengan izin peserta.", { raw: true, disclaimer: true }),
  c("ec-4", "english-camp", "Naik level setelah paket selesai: apa yang berubah?", "Info paket & jadwal batch", "Carousel", ["Instagram", "Facebook"], "review", "2026-12-28",
    "Banyak alumni lanjut dari Basic ke Intermediate atau ambil paket TOEFL/IELTS. Ini bedanya kelas dan target tiap level."),
];

// ---------------------------------------------------------------- reviews
function r(id, clientId, author, rating, date, text, replied, draftReply) {
  return { id, client_id: clientId, author, rating, date, text, replied: replied ? 1 : 0, draft_reply: draftReply };
}

const reviews = [
  r("rv-1", "senyum-sehat", "Sari Ramadhani", 5, "2026-12-19", "Dokternya jelasin dengan sabar, proses scaling hampir tanpa nyeri. Tempatnya bersih dan wangi.", true,
    "Terima kasih banyak, Kak Sari! Senang mendengar pengalaman scaling-nya nyaman. Sampai jumpa di kontrol 6 bulan lagi."),
  r("rv-2", "senyum-sehat", "Budi Hartono", 5, "2026-12-18", "Tempat bersih, antrean cepat, dan dijelaskan detail sebelum tindakan. Recommended.", false,
    "Terima kasih, Pak Budi! Kami senang Anda nyaman dengan pelayanan dan penjelasan tim. Sehat selalu untuk gigi Anda."),
  r("rv-3", "senyum-sehat", "Rina Marlina", 4, "2026-12-16", "Hasil scaling bagus banget. Cuma waktu tunggu agak lama karena ramai.", false,
    "Terima kasih, Kak Rina! Maaf atas waktu tunggu yang lebih lama dari biasanya. Kami sedang mengatur ulang jadwal agar lebih nyaman. Ditunggu kunjungan berikutnya."),
  r("rv-4", "senyum-sehat", "Hendra Gunawan", 3, "2026-12-15", "Jadwal saya mundur 30 menit dari yang dijanjikan. Pelayanan dokter tetap baik, tapi perlu diperbaiki untuk ketepatan waktu.", false,
    "Terima kasih atas masukannya, Pak Hendra, dan mohon maaf atas keterlambatan jadwal. Kami sudah mengevaluasi alur antrean dan akan mengabari lebih awal jika ada perubahan jadwal."),
  r("rv-5", "senyum-sehat", "Maya Sari", 5, "2026-12-13", "Anak saya yang takut ke dokter gigi jadi tenang. Dokter dan asistennya sabar sekali.", true,
    "Terima kasih, Bu Maya! Senang sekali mendengar anak Ibu jadi lebih tenang. Sampai jumpa di kontrol berikutnya."),
  r("rv-6", "lumiere", "Nisa Prameswari", 5, "2026-12-17", "Konsultasinya detail dan tidak dipaksa treatment. Kulit saya membaik setelah 3 sesi.", true,
    "Terima kasih, Kak Nisa! Senang kulitnya membaik. Kami tunggu di sesi berikutnya."),
  r("rv-7", "aure", "Fitri Handayani", 4, "2026-12-14", "Hasil hair color-nya bagus, sesuai referensi. Antriannya agak ramai di akhir pekan.", false,
    "Terima kasih, Kak Fitri! Senang warnanya sesuai referensi. Untuk akhir pekan, booking dulu via WA ya biar tidak menunggu."),
  r("rv-8", "paw-care", "Rina Kusumawati", 5, "2026-12-19", "Mochi biasanya takut ke dokter hewan, tapi di sini ditangani dengan sabar. Grooming-nya juga rapi.", true,
    "Terima kasih, Bu Rina! Senang Mochi nyaman. Sampai jumpa di jadwal vaksin berikutnya."),
  r("rv-9", "fisio-mandiri", "Andi Saputra", 5, "2026-12-18", "Dijelaskan programnya dengan jelas dan latihan di rumah gampang diikuti. Lutut saya jauh lebih nyaman.", true,
    "Terima kasih, Mas Andi! Senang mendengar lututnya membaik. Jangan lupa lanjutkan latihan mandiri dan jadwalkan sisa sesi."),
  r("rv-10", "bengkel-jaya", "Dedi Setiawan", 4, "2026-12-17", "Servis cepat dan harganya transparan. Cuma perlu booking dulu karena ramai.", false,
    "Terima kasih, Pak Dedi! Betul, booking via WhatsApp dulu biar tidak menunggu. Sampai jumpa di servis berikutnya."),
  r("rv-11", "barber-kapten", "Fikri Maulana", 5, "2026-12-18", "Kapster-nya paham banget bentuk wajah, hasilnya sesuai yang saya minta. Tempatnya nyaman.", true,
    "Terima kasih, Mas Fikri! Senang potongannya sesuai. Ditunggu 4 minggu lagi ya."),
  r("rv-12", "segar-spa", "Ayu Wulandari", 5, "2026-12-16", "Massage-nya enak, tempatnya bersih dan wangi. Harga sesuai kualitas.", false,
    "Terima kasih, Kak Ayu! Senang sesinya membuat rileks. Sampai jumpa di kunjungan berikutnya."),
  r("rv-13", "pak-karto", "Slamet Riyadi", 4, "2026-12-15", "Diterima dengan ramah, dijelaskan apa yang boleh dan tidak boleh dilakukan setelah terapi. Lumayan mengurangi pegal.", false,
    "Terima kasih, Pak Slamet! Senang pegalnya berkurang. Tetap istirahat dan lakukan gerakan ringan sesuai anjuran. Bila keluhan memburuk, periksakan ke tenaga medis."),
  r("rv-14", "bimbel-cerdas", "Ratih (orang tua Nadia)", 5, "2026-12-12", "Guru-gurunya komunikatif dan laporan progresnya jelas. Anak saya jadi lebih percaya diri.", true,
    "Terima kasih, Bu Ratih! Senang Nadia makin percaya diri. Kami teruskan laporan bulanannya ya."),
  r("rv-15", "english-camp", "Dinda Larasati", 5, "2026-12-16", "Tutor-tutornya sabar dan suasananya bikin berani ngomong. Enam minggu di sini lebih efektif daripada setahun les biasa.", false,
    "Terima kasih, Dinda! Senang sekali lihat kamu makin percaya diri ngomong. Sampai jumpa di kelas alumni atau batch berikutnya!"),
];

// ---------------------------------------------------------------- recall patients
function p(id, clientId, name, treatment, lastVisit, dueDate, status, value) {
  return { id, client_id: clientId, name, treatment, last_visit: lastVisit, due_date: dueDate, status, value };
}

const patients = [
  p("p-1", "senyum-sehat", "Ani S.", "Scaling", "2026-06-12", "2026-12-09", "contacted", 400_000),
  p("p-2", "senyum-sehat", "Budi P.", "Kontrol behel", "2026-11-14", "2026-12-12", "replied", 350_000),
  p("p-3", "senyum-sehat", "Citra M.", "Tambal gigi", "2026-06-20", "2026-12-15", "booked", 450_000),
  p("p-4", "senyum-sehat", "Dedi K.", "Scaling", "2026-06-03", "2026-12-18", "attended", 400_000),
  p("p-5", "senyum-sehat", "Eka W.", "Whitening", "2026-05-22", "2026-12-20", "due", 1_200_000),
  p("p-6", "senyum-sehat", "Fajar N.", "Kontrol behel", "2026-11-28", "2026-12-26", "contacted", 350_000),
  p("p-7", "senyum-sehat", "Gita R.", "Scaling", "2026-06-28", "2026-12-27", "due", 400_000),
  p("p-8", "senyum-sehat", "Hadi S.", "Kontrol pasca cabut", "2026-12-01", "2026-12-29", "booked", 250_000),
  p("p-9", "senyum-sehat", "Intan P.", "Whitening", "2026-06-15", "2026-12-30", "replied", 1_200_000),
  p("p-10", "senyum-sehat", "Joko A.", "Scaling", "2026-07-02", "2027-01-04", "due", 400_000),
  p("pp-1", "paw-care", "Mochi · Rina", "Vaksin rabies", "2025-12-18", "2026-12-18", "contacted", 350_000),
  p("pp-2", "paw-care", "Bruno · Andi", "Grooming", "2026-11-20", "2026-12-20", "booked", 180_000),
  p("pp-3", "paw-care", "Luna · Sari", "Obat cacing", "2026-09-25", "2026-12-24", "due", 150_000),
  p("pp-4", "paw-care", "Cimol · Dewi", "Kontrol pasca-operasi", "2026-12-10", "2026-12-24", "replied", 450_000),
  p("fp-1", "fisio-mandiri", "Andi Saputra", "Sisa paket fisioterapi (3 sesi)", "2026-12-05", "2026-12-15", "contacted", 1_200_000),
  p("fp-2", "fisio-mandiri", "Siti Aminah", "Sisa paket fisioterapi (2 sesi)", "2026-12-08", "2026-12-18", "booked", 800_000),
  p("fp-3", "fisio-mandiri", "Rudi Hartono", "Evaluasi program", "2026-11-25", "2026-12-23", "replied", 450_000),
  p("fp-4", "fisio-mandiri", "Maya Puspita", "Kontrol pemulihan", "2026-11-30", "2026-12-28", "due", 450_000),
  p("bp-1", "bengkel-jaya", "Dedi (Avanza)", "Servis berkala 10.000 km", "2026-06-15", "2026-12-15", "contacted", 850_000),
  p("bp-2", "bengkel-jaya", "Tono (Brio)", "Ganti oli", "2026-09-20", "2026-12-20", "booked", 450_000),
  p("bp-3", "bengkel-jaya", "Wawan (Xenia)", "Tune-up", "2026-06-25", "2026-12-27", "due", 600_000),
  p("kp-1", "barber-kapten", "Fikri", "Potong rambut", "2026-11-23", "2026-12-21", "replied", 60_000),
  p("kp-2", "barber-kapten", "Gilang", "Potong + cukur jenggot", "2026-11-25", "2026-12-23", "booked", 90_000),
  p("tk-1", "pak-karto", "Slamet", "Kontrol pasca terapi", "2026-12-07", "2026-12-21", "contacted", 250_000),
  p("tk-2", "pak-karto", "Yanti", "Kontrol lanjutan", "2026-12-01", "2026-12-29", "due", 200_000),
  p("tk-3", "pak-karto", "Bambang", "Terapi pemeliharaan", "2026-11-28", "2026-12-28", "replied", 250_000),
  p("bcp-1", "bimbel-cerdas", "Nabila · Bu Rina", "Evaluasi progres", "2026-11-21", "2026-12-21", "contacted", 600_000),
  p("bcp-2", "bimbel-cerdas", "Rafi · Pak Hendra", "Perpanjangan paket", "2026-09-25", "2026-12-24", "due", 1_500_000),
  p("ecp-1", "english-camp", "Dinda L.", "Upsell level Intermediate", "2026-11-02", "2026-12-21", "booked", 1_480_000),
  p("ecp-2", "english-camp", "Fikri A.", "Win-back alumni (paket Speaking 1 bulan)", "2026-10-15", "2026-12-18", "replied", 1_480_000),
  p("ecp-3", "english-camp", "Salsa N.", "Referral teman sekamar", "2026-12-10", "2026-12-23", "contacted", 1_480_000),
];

// ---------------------------------------------------------------- tasks
const tasks = [
  { id: "t-1", label: "Kirim pengingat H-3 raw video ke Salon Auré", client_id: "aure", due: "2026-12-21", done: 0, priority: "high" },
  { id: "t-2", label: "Tindak lanjuti review bintang 3 Klinik Estetika Vela", client_id: "vela", due: "2026-12-21", done: 0, priority: "high" },
  { id: "t-3", label: "Telepon Dewi (Vela) — approval > 4 hari, tawarkan bantuan", client_id: "vela", due: "2026-12-21", done: 0, priority: "high" },
  { id: "t-4", label: "Follow-up 5 pasien recall jatuh tempo Klinik Gigi Cendana", client_id: "cendana", due: "2026-12-22", done: 0, priority: "normal" },
  { id: "t-5", label: "Jadwalkan 2 audit gratis dari iklan Meta", client_id: null, due: "2026-12-22", done: 0, priority: "high" },
  { id: "t-6", label: "Minta testimoni video drg. Fajar (Lighthouse)", client_id: "amanah", due: "2026-12-27", done: 0, priority: "normal" },
  { id: "t-7", label: "Kirim laporan bulanan Klinik Gigi Bumi Dental", client_id: "bumi-dental", due: "2026-12-31", done: 0, priority: "normal" },
  { id: "t-8", label: "Siapkan rencana konten Januari untuk semua klien", client_id: null, due: "2026-12-28", done: 1, priority: "normal" },
  { id: "t-9", label: "Lengkapi verifikasi izin praktik Sangkal Putung Pak Karto", client_id: "pak-karto", due: "2026-12-22", done: 0, priority: "high" },
  { id: "t-10", label: "Kirim pengingat H-3 raw video ke Bengkel Jaya Motor", client_id: "bengkel-jaya", due: "2026-12-21", done: 0, priority: "high" },
  { id: "t-11", label: "Cek draf konten try out Januari Bimbel Cerdas", client_id: "bimbel-cerdas", due: "2026-12-23", done: 0, priority: "normal" },
  { id: "t-12", label: "Jadwalkan konten alumni batch 25 Desember English Camp Pare", client_id: "english-camp", due: "2026-12-22", done: 0, priority: "normal" },
];

// ---------------------------------------------------------------- leads
function lead(id, clinic, vertical, city, score, leak, status, date, contactWa, detail) {
  return { id, clinic, vertical, city, score, leak, status, date, contact_wa: contactWa, detail: JSON.stringify(detail) };
}

const leads = [
  lead("ld-1", "Klinik Gigi Permata", "dental", "Bandung", 42, 6_400_000, "Audit selesai", "2026-12-19", "081200000001", { note: "Contoh lead dari audit gratis." }),
  lead("ld-2", "Klinik Estetika Bening", "aesthetic", "Bandung", 58, 4_800_000, "Audit dijadwalkan", "2026-12-20", "081200000002", { note: "Contoh lead dari audit gratis." }),
  lead("ld-3", "Salon Kilau", "salon", "Bandung", 37, 1_900_000, "Baru masuk", "2026-12-21", "081200000003", { note: "Contoh lead dari audit gratis." }),
  lead("ld-4", "Klinik Gigi Harapan", "dental", "Cimahi", 49, 5_100_000, "Pilot ditawarkan", "2026-12-18", "081200000004", { note: "Contoh lead dari audit gratis." }),
  lead("ld-5", "Klinik Hewan Bintang", "hewan", "Bandung", 51, 3_600_000, "Baru masuk", "2026-12-21", "081200000005", { note: "Contoh lead vertical hewan." }),
  lead("ld-6", "Bimbel Pintar Cendekia", "bimbel", "Bandung", 39, 2_100_000, "Baru masuk", "2026-12-21", "081200000006", { note: "Contoh lead vertical bimbel." }),
  lead("ld-7", "Sangkal Putung Bu Tini", "sangkal_putung", "Cimahi", 44, 1_800_000, "Audit dijadwalkan", "2026-12-20", "081200000007", { note: "Contoh lead vertical sangkal putung, perlu cek izin praktik." }),
  lead("ld-8", "Kampung Inggris Mentari", "kursus_bahasa", "Kediri", 46, 2_400_000, "Baru masuk", "2026-12-21", "081200000008", { note: "Contoh lead vertical kursus bahasa (non-musiman, intake bergulir)." }),
];

// ---------------------------------------------------------------- bookings
// Buku booking lintas sumber (WA, DM, Google Maps, telepon, walk-in, referral, recall).
// Jumlah booking per klien diselaraskan dengan ALA - konten terbit - review baru
// dan minimal sebesar booking recall, supaya funnel klik -> chat -> booking -> hadir konsisten.
const waChats = {
  "senyum-sehat": 96, lumiere: 148, aure: 58, "bumi-dental": 34, cendana: 15, vela: 24,
  amanah: 21, rapi: 22, "paw-care": 82, "fisio-mandiri": 61, "bengkel-jaya": 40, "barber-kapten": 74,
  "segar-spa": 19, "pak-karto": 11, "bimbel-cerdas": 27, "english-camp": 56,
};

const FIRST_NAMES = [
  "Rani", "Budi", "Citra", "Dedi", "Eka", "Fajar", "Gita", "Hadi", "Intan", "Joko",
  "Kartika", "Lukman", "Maya", "Nanda", "Oki", "Putri", "Qori", "Rizky", "Sinta", "Tono",
  "Umar", "Vina", "Wawan", "Yanti", "Zaki", "Alya", "Bagas", "Dinda", "Erwin", "Farah",
  "Gilang", "Hana", "Ilham", "Jihan", "Kemal", "Laras", "Miko", "Nabila", "Oscar", "Pandu",
];
const LAST_INITIALS = ["P.", "S.", "W.", "R.", "H.", "M.", "N.", "K.", "A.", "T."];

const SERVICES = {
  dental: [["Scaling", 400_000], ["Kontrol behel", 350_000], ["Tambal gigi", 450_000], ["Whitening", 1_200_000], ["Cabut gigi", 300_000]],
  aesthetic: [["Facial", 450_000], ["Laser", 1_500_000], ["Body treatment", 750_000], ["Konsultasi + peeling", 600_000]],
  salon: [["Hair color", 450_000], ["Potong + creambath", 200_000], ["Smoothing", 900_000]],
  hewan: [["Vaksin rabies", 350_000], ["Grooming", 180_000], ["Steril", 1_200_000], ["Kontrol pasca-operasi", 450_000]],
  fisio: [["Sesi fisioterapi", 400_000], ["Paket 4 sesi", 1_400_000], ["Evaluasi program", 450_000]],
  bengkel: [["Ganti oli", 450_000], ["Servis berkala 10.000 km", 850_000], ["Tune-up", 600_000], ["Ganti ban", 1_100_000]],
  barbershop: [["Potong rambut", 60_000], ["Potong + cukur jenggot", 90_000], ["Hair mask + styling", 120_000]],
  spa: [["Massage 60 menit", 180_000], ["Body scrub", 250_000], ["Paket spa 2 jam", 350_000]],
  sangkal_putung: [["Terapi pasca cedera", 250_000], ["Kontrol lanjutan", 200_000], ["Terapi pemeliharaan", 250_000]],
  bimbel: [["Kelas reguler 1 bulan", 600_000], ["Paket try out", 350_000], ["Les privat 4 sesi", 800_000]],
  kursus_bahasa: [["Paket Speaking 2 minggu", 890_000], ["Paket Speaking 1 bulan", 1_480_000], ["Paket Intermediate 2 bulan", 2_850_000], ["Paket TOEFL 1 bulan", 1_650_000]],
};

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function isoDay(day) {
  return new Date(Date.UTC(2026, 11, day)).toISOString().slice(0, 10);
}

const NON_RECALL_POOL = ["wa", "wa", "wa", "instagram", "instagram", "google", "google", "walkin", "telepon", "referral"];

const bookings = [];
clients.forEach((c, ci) => {
  const target = Math.max(c.ala - c.content_published - c.new_reviews, c.recall_booked, 0);
  const recallCount = Math.min(c.recall_booked, target);
  const otherCount = target - recallCount;
  const services = SERVICES[c.vertical] ?? [["Layanan", 200_000]];
  const rand = rng(1000 + ci * 37);
  for (let i = 0; i < target; i++) {
    const isRecall = i >= otherCount;
    const source = isRecall ? "recall" : NON_RECALL_POOL[(ci * 3 + i) % NON_RECALL_POOL.length];
    const day = 1 + Math.floor(rand() * 29);
    const visitDate = isoDay(day);
    const status = day <= 20 ? (rand() < 0.9 ? "attended" : "cancelled") : "booked";
    const offset = 1 + Math.floor(rand() * 4);
    const bookingDate = isoDay(Math.max(1, day - offset));
    const svc = services[(ci + i) % services.length];
    const first = FIRST_NAMES[(ci * 5 + i * 7) % FIRST_NAMES.length];
    const last = LAST_INITIALS[(ci + i * 3) % LAST_INITIALS.length];
    bookings.push({
      id: `bk-${c.id}-${String(i + 1).padStart(2, "0")}`,
      client_id: c.id,
      name: `${first} ${last}`,
      service: isRecall ? `${svc[0]} (recall)` : svc[0],
      source,
      value: svc[1],
      booking_date: bookingDate,
      visit_date: visitDate,
      status,
      note: isRecall ? "Dari daftar recall" : "",
      created_by: isRecall ? "ops" : ci % 2 === 0 ? "ops" : "klien",
    });
  }
});

// ---------------------------------------------------------------- write SQL
const parts = [
  "-- Data demo Diurus. AUTO-GENERATED oleh scripts/gen-seed.mjs — jangan diedit manual.",
  "-- Semua akun demo memakai password: " + PASSWORD,
  "",
  ...users.map((u) => insertSql("users", u)),
  "",
  ...clients.map((c) => insertSql("clients", c)),
  "",
  ...content.map((c) => insertSql("content_items", c)),
  "",
  ...reviews.map((r) => insertSql("reviews", r)),
  "",
  ...patients.map((p) => insertSql("recall_patients", p)),
  "",
  ...tasks.map((t) => insertSql("tasks", t)),
  "",
  ...leads.map((l) => insertSql("leads", l)),
  "",
];

const target = path.join(process.cwd(), "migrations", "0002_seed.sql");
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, parts.join("\n"), "utf8");
console.log(
  `Wrote ${target}: ${users.length} users, ${clients.length} clients, ${content.length} konten, ${reviews.length} review, ${patients.length} pasien recall, ${tasks.length} tugas, ${leads.length} lead`,
);

const bookingParts = [
  "-- Buku booking + chat WA demo. AUTO-GENERATED oleh scripts/gen-seed.mjs — jangan diedit manual.",
  "-- Dijalankan setelah 0003_bookings.sql (tabel bookings + kolom clients.wa_chats).",
  "",
  ...Object.entries(waChats).map(([id, n]) => `UPDATE clients SET wa_chats = ${q(n)} WHERE id = ${q(id)};`),
  "",
  ...bookings.map((b) => insertSql("bookings", b)),
  "",
];
const bookingTarget = path.join(process.cwd(), "migrations", "0004_bookings_seed.sql");
fs.writeFileSync(bookingTarget, bookingParts.join("\n"), "utf8");
console.log(`Wrote ${bookingTarget}: ${bookings.length} booking, ${Object.keys(waChats).length} klien dengan wa_chats`);
