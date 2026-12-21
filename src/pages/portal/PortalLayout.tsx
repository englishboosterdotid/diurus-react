import { Link, Navigate, NavLink, Outlet, useLocation, useSearchParams } from "react-router-dom";
import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  ChartColumn,
  Eye,
  LayoutDashboard,
  LogOut,
  SquareCheck,
  Star,
  User,
  type LucideProps,
} from "lucide-react";
import type { ComponentType } from "react";
import { useAuth } from "../../lib/auth";
import { PortalDataProvider, usePortal } from "../../lib/data";
import { ErrorBox, Flash, Loading, Logo } from "../../components/ui";

const TABS: { path: string; label: string; icon: ComponentType<LucideProps>; end?: boolean; badge?: "approvals" | "reviews" }[] = [
  { path: "/portal", label: "Ringkasan", icon: LayoutDashboard, end: true },
  { path: "/portal/approvals", label: "Approval", icon: SquareCheck, badge: "approvals" },
  { path: "/portal/content", label: "Konten", icon: CalendarDays },
  { path: "/portal/reviews", label: "Review", icon: Star, badge: "reviews" },
  { path: "/portal/recall", label: "Recall", icon: CalendarClock },
  { path: "/portal/bookings", label: "Booking", icon: CalendarCheck },
  { path: "/portal/report", label: "Laporan", icon: ChartColumn },
];

function PortalShell({ onSelectClient }: { onSelectClient: (id: string) => void }) {
  const { user, logout } = useAuth();
  const { data, loading, error, reload, flash, flashTone, clearFlash } = usePortal();
  const preview = user?.role === "ops";
  const href = (path: string) => (preview && data ? `${path}?client=${data.client.id}` : path);

  return (
    <div className="min-h-screen bg-[#f4f6f4] text-ink">
      <header className="sticky top-0 z-30 border-b border-[#e3e8e3] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[64px] max-w-[1180px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Diurus — beranda" className="shrink-0">
            <Logo />
          </Link>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {preview && data ? (
              <form className="flex items-center gap-2" onSubmit={(e) => e.preventDefault()}>
                <label htmlFor="portal-client" className="hidden text-[12px] font-medium text-muted md:inline">
                  Pratinjau sebagai klien
                </label>
                <select
                  id="portal-client"
                  value={data.client.id}
                  onChange={(e) => onSelectClient(e.target.value)}
                  className="h-10 max-w-[170px] rounded-full border border-[#d5dbd4] bg-[#f7f9f7] px-3 text-[13px] font-semibold text-ink outline-none sm:max-w-[250px]"
                >
                  {data.allClients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </form>
            ) : (
              <span className="hidden items-center gap-2 rounded-full border border-[#e0e5e0] px-3 py-2 text-[12.5px] font-semibold text-[#4b5b56] sm:inline-flex">
                <User size={14} />
                {user?.name}
              </span>
            )}
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#d5dbd4] px-3.5 text-[12.5px] font-semibold text-ink hover:bg-[#f4f6f4]"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        {data && (
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
            <nav className="no-scrollbar -mb-px flex gap-1 overflow-x-auto" aria-label="Navigasi portal klien">
              {TABS.map((tab) => {
                const badge =
                  tab.badge === "approvals"
                    ? data.content.filter((c) => c.status === "approval").length
                    : tab.badge === "reviews"
                      ? data.reviews.filter((r) => !r.replied).length
                      : 0;
                return (
                  <NavLink
                    key={tab.path}
                    to={href(tab.path)}
                    end={tab.end}
                    className={({ isActive }) =>
                      `inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-[13.5px] font-semibold transition-colors ${
                        isActive ? "border-brand text-brand" : "border-transparent text-[#5b6a65] hover:text-ink"
                      }`
                    }
                  >
                    <tab.icon size={16} />
                    {tab.label}
                    {badge > 0 && (
                      <span className="rounded-full bg-[#fbf1dc] px-1.5 py-0.5 text-[10.5px] font-bold leading-none text-[#8a5c10]">{badge}</span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {preview && data && (
        <div className="border-b border-[#f0dfb9] bg-[#fbf6e9]">
          <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[12px] text-[#7a5a1d] sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2">
              <Eye size={14} />
              Mode pratinjau tim Diurus — Anda melihat portal {data.client.name} seperti yang dilihat klien.
            </span>
            <Link to="/dashboard" className="font-semibold text-ink hover:underline">
              Kembali ke Ops Console
            </Link>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="space-y-5">
          {flash && (
            <Flash tone={flashTone} onClose={clearFlash}>
              {flash}
            </Flash>
          )}
          {error && !data ? (
            <ErrorBox message={error} onRetry={() => void reload()} />
          ) : loading && !data ? (
            <Loading label="Memuat portal klien…" />
          ) : data ? (
            <Outlet />
          ) : null}
        </div>
      </main>

      {data && (
        <footer className="mx-auto flex max-w-[1180px] flex-col gap-2 px-4 pb-10 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Portal klien {data.client.name} · data tersimpan di D1 (Cloudflare)</span>
          {preview ? (
            <Link to="/dashboard" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">
              Kembali ke Ops Console
            </Link>
          ) : (
            <span>Butuh bantuan? Balas lewat WhatsApp tim Diurus.</span>
          )}
        </footer>
      )}
    </div>
  );
}

export function PortalLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [params, setParams] = useSearchParams();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6f4]">
        <Loading label="Memeriksa sesi…" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  const clientParam = user.role === "ops" ? (params.get("client") ?? undefined) : undefined;
  return (
    <PortalDataProvider clientParam={clientParam}>
      <PortalShell
        onSelectClient={(id) => {
          setParams({ client: id });
        }}
      />
    </PortalDataProvider>
  );
}
