import { ArrowUpRight, Check } from "lucide-react";
import type { VerticalPack } from "../lib/types";
import { shortIDR } from "../lib/format";
import { maxSetup, TIER_FEATURES } from "../lib/verticals";
import { Pill } from "./ui";

export function PricingBlock({
  verticals,
  pack,
  onSelect,
}: {
  verticals: VerticalPack[];
  pack: VerticalPack;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <div className="mb-9 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Pilih jenis bisnis">
        {verticals.map((v) => {
          const active = v.id === pack.id;
          return (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(v.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12.5px] font-semibold transition-colors ${
                active
                  ? "border-ink bg-ink text-white"
                  : "border-[#ddd8c9] bg-white/60 text-[#5d6d68] hover:border-[#b9b3a2] hover:text-ink"
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: active ? "#cdeadd" : v.tone }} />
              {v.label}
            </button>
          );
        })}
      </div>

      <p className="mx-auto mb-6 max-w-[680px] text-center text-[13.5px] leading-relaxed text-muted">
        <span className="font-semibold text-ink">{pack.label}</span> · {pack.desc}
      </p>

      <div className={`grid gap-5 ${pack.pricing.length === 2 ? "mx-auto max-w-[860px] md:grid-cols-2" : "md:grid-cols-3"}`}>
        {pack.pricing.map((tier) => {
          const dark = Boolean(tier.popular);
          return (
            <div
              key={tier.name}
              className={`relative flex flex-col rounded-[24px] border p-6 sm:p-7 ${
                dark
                  ? "border-ink bg-ink text-[#f6f2e7] shadow-[0_24px_60px_-30px_rgba(12,29,26,0.55)]"
                  : "border-[#e0ddd1] bg-white text-ink"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`text-[12px] font-semibold uppercase tracking-[0.1em] ${dark ? "text-[#cdeadd]" : "text-brand"}`}>Paket {tier.name}</p>
                {tier.popular && <Pill tone="brand">Paling populer</Pill>}
              </div>
              <p className="mt-4 flex items-baseline gap-1.5">
                <span className="text-[32px] font-bold leading-none tracking-[-0.04em]">{shortIDR(tier.price)}</span>
                <span className={`text-[13px] ${dark ? "text-[#9dbab0]" : "text-muted"}`}>/bulan</span>
              </p>
              <p className={`mt-2 text-[13px] leading-relaxed ${dark ? "text-[#b9cfc8]" : "text-muted"}`}>{tier.desc}</p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {(TIER_FEATURES[tier.name] ?? []).map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] leading-snug">
                    <Check size={15} className={`mt-0.5 shrink-0 ${dark ? "text-[#cdeadd]" : "text-brand"}`} />
                    <span className={dark ? "text-[#e6efec]" : "text-[#33433f]"}>{f}</span>
                  </li>
                ))}
              </ul>
              <a href="/audit" className={`btn mt-6 w-full ${dark ? "btn-brand" : "btn-dark"}`}>
                Mulai dari audit gratis
                <ArrowUpRight size={15} />
              </a>
            </div>
          );
        })}
      </div>

      <div className="mx-auto mt-6 max-w-[900px] space-y-2 text-center text-[12.5px] leading-relaxed text-muted">
        <p>
          Setup {shortIDR(maxSetup(pack))} — <span className="font-medium text-ink">gratis</span> bila closing ≤14 hari setelah audit atau prepay 6 bulan. Pilot 30
          hari {shortIDR(pack.pilot)} sekali bayar, tanpa kontrak.
        </p>
        <p>Add-on: iklan berbayar Rp 1,499 jt/bln · Maps booster Rp 1,25 jt/bln · cabang tambahan Rp 1,25 jt/bln · editing 4 video Rp 500 rb.</p>
      </div>
    </div>
  );
}
