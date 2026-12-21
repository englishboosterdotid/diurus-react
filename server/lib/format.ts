export const BRAND = {
  name: "Diurus",
  tagline: "Pemasaran lokal untuk klinik & salon, diurus sampai tuntas.",
  wa: "6281234567890",
  email: "halo@diurus.id",
  city: "Bandung",
};

export function rupiah(value: number): string {
  return "Rp " + value.toLocaleString("id-ID");
}

export function shortIDR(value: number): string {
  if (value === 0) return "Rp 0";
  if (value >= 1_000_000_000) {
    return "Rp " + (value / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 2 }) + " M";
  }
  if (value >= 1_000_000) {
    return "Rp " + (value / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 3 }) + " jt";
  }
  if (value >= 1_000) {
    return "Rp " + Math.round(value / 1_000) + " rb";
  }
  return "Rp " + value;
}

export function dateID(iso: string, opts?: Intl.DateTimeFormatOptions): string {
  const date = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  return date.toLocaleDateString("id-ID", opts ?? { day: "numeric", month: "short", year: "numeric" });
}

export function dayMonth(iso: string): string {
  return dateID(iso, { day: "numeric", month: "short" });
}

export function weekdayID(iso: string): string {
  return dateID(iso, { weekday: "long" });
}

export function initials(name: string): string {
  const skip = new Set(["klinik", "gigi", "estetika", "salon", "dental", "clinic", "aesthetic", "bengkel", "bimbel", "&"]);
  const words = name
    .replace(/[^\p{L}\s]/gu, "")
    .split(/\s+/)
    .filter((w) => w && !skip.has(w.toLowerCase()));
  const source = words.length ? words : name.split(/\s+/);
  return source
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function waLink(message: string): string {
  return `https://wa.me/${BRAND.wa}?text=${encodeURIComponent(message)}`;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function pct(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function e(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
