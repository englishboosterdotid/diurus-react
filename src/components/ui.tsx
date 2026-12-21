import type { ComponentType, ReactNode } from "react";
import { Check, CircleCheck, CircleX, Minus, Star, X, type LucideProps } from "lucide-react";

export type IconType = ComponentType<LucideProps>;

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`relative inline-flex h-9 w-9 items-center justify-center rounded-[11px] ${onDark ? "bg-[#f3efe3]" : "bg-ink"}`}>
        <svg viewBox="0 0 32 32" className="h-[22px] w-[22px]" aria-hidden="true">
          <circle cx="14" cy="18" r="6.4" fill="none" stroke={onDark ? "#0c1d1a" : "#cdeadd"} strokeWidth="3.2" />
          <rect x="19.4" y="5.5" width="3.4" height="19" rx="1.7" fill={onDark ? "#0c1d1a" : "#cdeadd"} />
        </svg>
      </span>
      <span className={`text-[19px] font-bold tracking-[-0.03em] ${onDark ? "text-[#f8f5ec]" : "text-ink"}`}>
        diurus<span className={onDark ? "text-[#cdeadd]" : "text-brand"}>.</span>
      </span>
    </span>
  );
}

export function Avatar({ label, tone = "#0f6b5c", size = 40 }: { label: string; tone?: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, background: tone, fontSize: Math.round(size * 0.34) }}
      aria-hidden="true"
    >
      {label}
    </span>
  );
}

const PILL_TONES: Record<string, string> = {
  neutral: "bg-[#f0f2ef] text-[#4b5b56] border-[#e0e5e0]",
  green: "bg-[#e6f5ee] text-[#0b574a] border-[#c9e7da]",
  amber: "bg-[#fbf1dc] text-[#8a5c10] border-[#f0dfb9]",
  red: "bg-[#fbe8e2] text-[#a23f24] border-[#f3cdc1]",
  brand: "bg-brand text-white border-brand",
  dark: "bg-ink text-[#f8f5ec] border-ink",
  outline: "bg-transparent text-[#4b5b56] border-[#d5dbd4]",
  blue: "bg-[#e7f0f5] text-[#2c5a77] border-[#c8dce8]",
  purple: "bg-[#efeaf7] text-[#544585] border-[#dcd2ee]",
};

export function Pill({ children, tone = "neutral", className = "" }: { children?: ReactNode; tone?: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold leading-none ${
        PILL_TONES[tone] ?? PILL_TONES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function HealthBadge({ health }: { health: string }) {
  const map =
    {
      green: { label: "Sehat", dot: "#1c8a6b", cls: "text-[#0b574a] bg-[#e6f5ee] border-[#c9e7da]" },
      amber: { label: "Perlu perhatian", dot: "#c4861c", cls: "text-[#8a5c10] bg-[#fbf1dc] border-[#f0dfb9]" },
      red: { label: "Risiko churn", dot: "#c9482b", cls: "text-[#a23f24] bg-[#fbe8e2] border-[#f3cdc1]" },
    }[health] ?? { label: "Sehat", dot: "#1c8a6b", cls: "text-[#0b574a] bg-[#e6f5ee] border-[#c9e7da]" };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold leading-none ${map.cls}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: map.dot }} />
      {map.label}
    </span>
  );
}

const ACCENTS = {
  brand: "bg-[#e9f4ef] text-brand",
  amber: "bg-[#fbf1dc] text-[#a06c14]",
  rose: "bg-[#fbe8e2] text-[#b04a2f]",
  sky: "bg-[#e7f0f5] text-[#2c5a77]",
  ink: "bg-[#eceee9] text-ink",
};

export function Stat({
  label,
  value,
  hint,
  icon: IconCmp,
  accent = "brand",
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: IconType;
  accent?: keyof typeof ACCENTS;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        {IconCmp && (
          <span className={`flex h-8 w-8 items-center justify-center rounded-[10px] ${ACCENTS[accent]}`}>
            <IconCmp size={16} />
          </span>
        )}
      </div>
      <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">{value}</p>
      {hint && <p className="mt-2.5 text-[12px] text-muted">{hint}</p>}
    </div>
  );
}

export function ProgressBar({ value, tone = "#0f6b5c" }: { value: number; tone?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eef1ee]">
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, value)}%`, background: tone }} />
    </div>
  );
}

export function Funnel({ stages }: { stages: { label: string; value: number; hint?: string }[] }) {
  const first = stages[0]?.value || 1;
  const shades = ["#0f6b5c", "#1c8471", "#3b9c88", "#6bb8a7", "#9dd2c5"];
  return (
    <div className="space-y-3">
      {stages.map((s, i) => {
        const width = Math.max(4, Math.round((s.value / first) * 100));
        return (
          <div key={s.label}>
            <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
              <span className="font-medium text-ink">{s.label}</span>
              <span className="text-muted">
                <span className="font-semibold text-ink">{s.value}</span>
                {s.hint ? ` · ${s.hint}` : ""}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#eef1ee]">
              <div className="h-full rounded-full" style={{ width: `${width}%`, background: shades[i] ?? "#0f6b5c" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Rating ${rating} dari 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={13} className={i < rating ? "fill-[#e0a12c] text-[#e0a12c]" : "text-[#d5dbd4]"} />
      ))}
    </span>
  );
}

export function Flash({ tone = "ok", children, onClose }: { tone?: "ok" | "warn" | "error"; children?: ReactNode; onClose?: () => void }) {
  const map = {
    ok: "border-[#c9e7da] bg-[#e6f5ee] text-[#0b574a]",
    warn: "border-[#f0dfb9] bg-[#fbf6e9] text-[#7a5a1d]",
    error: "border-[#f3cdc1] bg-[#fbe8e2] text-[#a23f24]",
  }[tone];
  const IconCmp = tone === "ok" ? CircleCheck : CircleX;
  return (
    <div role="status" className={`flex items-start gap-2.5 rounded-[16px] border px-4 py-3.5 text-[13px] font-medium ${map}`}>
      <IconCmp size={17} className="mt-0.5 shrink-0" />
      <span className="flex-1">{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Tutup pesan" className="shrink-0 rounded-full p-0.5 opacity-70 hover:opacity-100">
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export function Loading({ label = "Memuat…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-16 text-[13px] text-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#c9d1cc] border-t-brand" />
      {label}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card px-6 py-10 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#fbe8e2] text-[#a23f24]">
        <CircleX size={20} />
      </span>
      <p className="mt-3 text-[14px] font-semibold text-ink">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-dark btn-sm mt-4">
          Coba lagi
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: IconCmp, title, text, action }: { icon: IconType; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card px-6 py-12 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eef1ee] text-muted">
        <IconCmp size={22} />
      </span>
      <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-ink">{title}</h2>
      {text && <p className="mx-auto mt-1.5 max-w-md text-[13.5px] leading-relaxed text-muted">{text}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function CheckMark({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#e6f5ee] text-brand">
      <Check size={13} />
    </span>
  ) : (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#f3f1ea] text-[#9aa5a0]">
      <Minus size={13} />
    </span>
  );
}

export function ScoreRing({ score, color, label }: { score: number; color: string; label: string }) {
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const dash = (Math.max(0, Math.min(100, score)) / 100) * circ;
  return (
    <div className="relative inline-flex h-[136px] w-[136px] items-center justify-center">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#eef1ee" strokeWidth="10" />
        <circle cx="60" cy="60" r={radius} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${dash} ${circ - dash}`} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[34px] font-bold leading-none tracking-[-0.04em] text-ink">{score}</span>
        <span className="mt-1 text-[11.5px] font-semibold text-muted">{label}</span>
      </div>
    </div>
  );
}
