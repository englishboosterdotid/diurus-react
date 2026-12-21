export const CONTENT_STATUS_TONE: Record<string, string> = {
  draft: "neutral",
  review: "blue",
  approval: "amber",
  scheduled: "purple",
  published: "green",
};

export const RECALL_STATUS_TONE: Record<string, string> = {
  due: "amber",
  contacted: "blue",
  replied: "purple",
  booked: "brand",
  attended: "green",
};

export const FORMAT_TONE: Record<string, string> = {
  Reel: "purple",
  Carousel: "blue",
  Single: "neutral",
  Story: "amber",
};

export const LEAD_STATUSES = ["Baru masuk", "Audit dijadwalkan", "Audit selesai", "Pilot ditawarkan"] as const;

export const PORTAL_STATUS_TEXT: Record<string, string> = {
  draft: "Draft",
  review: "Disiapkan tim",
  approval: "Butuh persetujuan Anda",
  scheduled: "Terjadwal",
  published: "Terbit",
};
