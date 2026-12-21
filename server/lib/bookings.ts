import type { BookingRow } from "./schema";

export interface BookingSourceDef {
  id: string;
  label: string;
  tone: string;
}

export const BOOKING_SOURCES: BookingSourceDef[] = [
  { id: "wa", label: "WhatsApp", tone: "green" },
  { id: "instagram", label: "Instagram / DM", tone: "purple" },
  { id: "google", label: "Google Maps", tone: "blue" },
  { id: "telepon", label: "Telepon", tone: "outline" },
  { id: "walkin", label: "Datang langsung", tone: "amber" },
  { id: "referral", label: "Referral", tone: "brand" },
  { id: "recall", label: "Recall", tone: "blue" },
  { id: "lainnya", label: "Lainnya", tone: "neutral" },
];

const SOURCE_MAP = new Map(BOOKING_SOURCES.map((s) => [s.id, s]));

export function bookingSource(id: string): BookingSourceDef {
  return SOURCE_MAP.get(id) ?? { id, label: id, tone: "neutral" };
}

export function isBookingSource(id: string): boolean {
  return SOURCE_MAP.has(id);
}

export const BOOKING_STATUSES = ["booked", "attended", "cancelled"] as const;

export const BOOKING_STATUS_LABEL: Record<string, string> = {
  booked: "Booking",
  attended: "Hadir",
  cancelled: "Batal",
};

export const BOOKING_STATUS_TONE: Record<string, string> = {
  booked: "amber",
  attended: "green",
  cancelled: "red",
};

export interface BookingSourceSummary {
  id: string;
  label: string;
  tone: string;
  count: number;
  value: number;
  attended: number;
}

export interface BookingSummary {
  total: number;
  attended: number;
  booked: number;
  cancelled: number;
  value: number;
  attendedValue: number;
  bySource: BookingSourceSummary[];
}

/** Ringkas buku booking: booking batal tidak dihitung ke total maupun nilai. */
export function summarizeBookings(rows: BookingRow[]): BookingSummary {
  const active = rows.filter((r) => r.status !== "cancelled");
  const attended = active.filter((r) => r.status === "attended");
  const booked = active.filter((r) => r.status === "booked");
  const cancelled = rows.filter((r) => r.status === "cancelled");

  const bySource = BOOKING_SOURCES.map((s) => {
    const list = active.filter((r) => r.source === s.id);
    return {
      id: s.id,
      label: s.label,
      tone: s.tone,
      count: list.length,
      value: list.reduce((sum, r) => sum + r.value, 0),
      attended: list.filter((r) => r.status === "attended").length,
    };
  })
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count);

  return {
    total: active.length,
    attended: attended.length,
    booked: booked.length,
    cancelled: cancelled.length,
    value: active.reduce((sum, r) => sum + r.value, 0),
    attendedValue: attended.reduce((sum, r) => sum + r.value, 0),
    bySource,
  };
}
