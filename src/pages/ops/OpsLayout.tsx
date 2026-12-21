import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Building,
  CalendarClock,
  ChartColumn,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  SquareCheck,
  SquareKanban,
  User,
  type LucideProps,
} from "lucide-react";
import type { ComponentType } from "react";
import { useAuth } from "../../lib/auth";
import { OpsDataProvider, useOps } from "../../lib/data";
import { initials } from "../../lib/format";
import { ErrorBox, Flash, Loading, Logo } from "../../components/ui";

const NAV: { to: string; label: string; icon: ComponentType<LucideProps>; end?: boolean; badge?: boolean }[] = [
  { to: "/dashboard", label: "Ringkasan", icon: LayoutDashboard, end: true },
  { to: "/dashboard/clients", label: "Klien", icon: Building },
  { to: "/dashboard/content", label: "Produksi konten", icon: SquareKanban },
  { to: "/dashboard/approvals", label: "Approval", icon: SquareCheck, badge: true },
  { to: "/dashboard/recall", label: "Recall", icon: CalendarClock },
  { to: "/dashboard/reports", label: "Laporan", icon: ChartColumn },
];

function pageMeta(pathname: string): { title: string; sub: string } {
  if (pathname === "/dashboard") return { title: "Ringkasan", sub: "Portofolio klien, pipeline, tugas, dan lead" };
  if (pathname === "/dashboard/clients") return { title: "Klien", sub: "Semua klien aktif dan prospek" };
  if (pathname.startsWith("/dashboard/clients/")) return { title: "Detail klien", sub: "Konten, booking, recall, dan tugas" };
  if (pathname === "/dashboard/content") return { title: "Produksi konten", sub: "Antrian produksi dari draft sampai terbit" };
  if (pathname === "/dashboard/approvals") return { title: "Approval", sub: "Konten yang menunggu persetujuan klien" };
  if (pathname === "/dashboard/recall") return { title: "Recall", sub: "Aturan recall per vertical dan antrian pasien" };
  if (pathname === "/dashboard/reports") return { title: "Laporan", sub: "Perbandingan hasil bulanan semua klien" };
  return { title: "Ops Console", sub: "" };
}

function OpsShell() {
  const { user, logout } = useAuth();
  const { data, loading, error, reload, flash, flashTone, clearFlash } = useOps();
  const location = useLocation();
  const meta = pageMeta(location.pathname);
  const approvalCount = data ? data.content.filter((c) => c.status === "approval").length : 0;
  const openTasks = data ? data.tasks.filter((t) => !t.done).length : 0;

  return (
    <div className="flex min-h-screen bg-[#f4f6f4] text-ink">
      <aside className="sticky top-0 hidden h-screen w-[252px] shrink-0 lg:block">
        <div className="flex h-full flex-col bg-ink px-4 pb-4 pt-5 text-[#c4d6d0]">
          <div className="flex items-center justify-between px-2">
            <Link to="/" aria-label="Diurus — beranda">
              <Logo onDark />
            </Link>
          </div>
          <p className="mt-3 px-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7fa79a]">Ops Console</p>
          <nav className="mt-6 flex-1 space-y-1" aria-label="Navigasi ops console">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                    isActive ? "bg-white/[0.09] text-white" : "text-[#a9c0b8] hover:bg-white/[0.05] hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <item.icon size={17} className={isActive ? "text-[#cdeadd]" : "text-[#7fa79a]"} />
                      {item.label}
                    </span>
                    {item.badge && approvalCount > 0 && (
                      <span className="rounded-full bg-[#cdeadd] px-2 py-0.5 text-[10.5px] font-bold text-[#084438]">{approvalCount}</span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5 text-[12px]">
              <span className="text-[#a9c0b8]">Tugas terbuka</span>
              <span className="font-bold text-white">{openTasks}</span>
            </div>
            <Link
              to="/portal"
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#a9c0b8] transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <span className="flex items-center gap-2.5">
                <ExternalLink size={16} className="text-[#7fa79a]" />
                Portal klien (pratinjau)
              </span>
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-[#a9c0b8] transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <LogOut size={16} className="text-[#7fa79a]" />
              Keluar
            </button>
            <div className="mt-2 flex items-center gap-2.5 rounded-2xl bg-white/[0.05] px-3 py-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#cdeadd] text-[12px] font-bold text-[#084438]">
                {initials(user?.name ?? "?")}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-white">{user?.name}</p>
                <p className="text-[11px] text-[#7fa79a]">Founder · solo</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#e3e8e3] bg-white/90 backdrop-blur">
          <div className="flex h-[68px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Link to="/" className="shrink-0 lg:hidden" aria-label="Diurus — beranda">
                <Logo />
              </Link>
              <div className="hidden min-w-0 sm:block">
                <h1 className="truncate text-[19px] font-bold tracking-[-0.025em] text-ink">{meta.title}</h1>
                <p className="hidden truncate text-[12px] text-muted md:block">{meta.sub}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="hidden rounded-full border border-[#e0e5e0] px-3 py-2 text-[12px] font-medium text-muted md:inline">Sen, 21 Des 2026</span>
              <span className="hidden items-center gap-2 rounded-full border border-[#e0e5e0] px-3 py-2 text-[12px] font-medium text-[#4b5b56] sm:inline-flex">
                <User size={14} />
                {user?.name}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[13px] font-bold text-white">{initials(user?.name ?? "?")}</span>
            </div>
          </div>
          <div className="no-scrollbar flex gap-1 overflow-x-auto border-t border-[#eef1ee] px-3 lg:hidden">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-[13px] font-semibold ${
                    isActive ? "border-brand text-brand" : "border-transparent text-[#5b6a65]"
                  }`
                }
              >
                <item.icon size={15} />
                {item.label}
              </NavLink>
            ))}
          </div>
        </header>

        <main className="flex-1">
          <div className="mx-auto max-w-[1340px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            <div className="sm:hidden">
              <h1 className="text-[20px] font-bold tracking-[-0.025em] text-ink">{meta.title}</h1>
              <p className="text-[12px] text-muted">{meta.sub}</p>
            </div>
            {flash && (
              <Flash tone={flashTone} onClose={clearFlash}>
                {flash}
              </Flash>
            )}
            {error && !data ? (
              <ErrorBox message={error} onRetry={() => void reload()} />
            ) : loading && !data ? (
              <Loading label="Memuat data ops…" />
            ) : (
              <Outlet />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export function OpsLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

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
  if (user.role !== "ops") {
    return <Navigate to="/portal" replace />;
  }
  return (
    <OpsDataProvider>
      <OpsShell />
    </OpsDataProvider>
  );
}
