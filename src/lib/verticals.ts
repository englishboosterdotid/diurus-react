import type { VerticalPack } from "./types";

export function getVertical(verticals: VerticalPack[], id: string | undefined | null): VerticalPack {
  return verticals.find((v) => v.id === id) ?? verticals.find((v) => v.id === "dental") ?? verticals[0];
}

export function pricingFrom(pack: VerticalPack): number {
  return Math.min(...pack.pricing.map((t) => t.price));
}

export function maxSetup(pack: VerticalPack): number {
  return pack.pricing.some((t) => t.name === "Pro") ? 2_500_000 : 1_500_000;
}

export function verticalLabel(verticals: VerticalPack[], id: string): string {
  return getVertical(verticals, id).label;
}

export const TIER_FEATURES: Record<string, string[]> = {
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
