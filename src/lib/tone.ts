export const CONTENT_STATUS_TONE: Record<string, string> = {
  draft: "neutral",
  review: "blue",
  approval: "amber",
  scheduled: "purple",
  published: "green",
};

export const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  review: "Review internal",
  approval: "Approval klien",
  scheduled: "Terjadwal",
  published: "Terbit",
};

export const PORTAL_STATUS_TEXT: Record<string, string> = {
  draft: "Draft",
  review: "Disiapkan tim",
  approval: "Butuh persetujuan Anda",
  scheduled: "Terjadwal",
  published: "Terbit",
};

export const FORMAT_TONE: Record<string, string> = {
  Reel: "purple",
  Carousel: "blue",
  Single: "neutral",
  Story: "amber",
};

export const RECALL_STATUS_TONE: Record<string, string> = {
  due: "amber",
  contacted: "blue",
  replied: "purple",
  booked: "brand",
  attended: "green",
};

export const RECALL_STATUS_LABEL: Record<string, string> = {
  due: "Jatuh tempo",
  contacted: "Dihubungi",
  replied: "Membalas",
  booked: "Booking",
  attended: "Hadir",
};

export const LEAD_STATUSES = ["Baru masuk", "Audit dijadwalkan", "Audit selesai", "Pilot ditawarkan"] as const;

export const HEALTH_LABEL: Record<string, string> = {
  green: "Sehat",
  amber: "Perlu perhatian",
  red: "Risiko churn",
};
