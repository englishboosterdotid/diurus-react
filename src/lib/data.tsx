import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { apiGet } from "./api";
import type { OpsData, PortalData } from "./types";

interface FlashState {
  flash: string | null;
  flashTone: "ok" | "warn" | "error";
  notify: (message: string, tone?: "ok" | "warn" | "error") => void;
  clearFlash: () => void;
}

function useFlash(): FlashState {
  const [flash, setFlash] = useState<string | null>(null);
  const [flashTone, setFlashTone] = useState<"ok" | "warn" | "error">("ok");
  const timer = useRef<number | null>(null);

  const clearFlash = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    setFlash(null);
  }, []);

  const notify = useCallback((message: string, tone: "ok" | "warn" | "error" = "ok") => {
    if (timer.current) window.clearTimeout(timer.current);
    setFlashTone(tone);
    setFlash(message);
    timer.current = window.setTimeout(() => setFlash(null), 5500);
  }, []);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  return useMemo(() => ({ flash, flashTone, notify, clearFlash }), [flash, flashTone, notify, clearFlash]);
}

// ---------------------------------------------------------------- ops
interface OpsState extends FlashState {
  data: OpsData | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const OpsContext = createContext<OpsState | null>(null);

export function OpsDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<OpsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const f = useFlash();

  const reload = useCallback(async () => {
    try {
      setError(null);
      const res = await apiGet<OpsData>("/api/ops/data");
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo<OpsState>(() => ({ data, loading, error, reload, ...f }), [data, loading, error, reload, f]);
  return <OpsContext.Provider value={value}>{children}</OpsContext.Provider>;
}

export function useOps(): OpsState {
  const ctx = useContext(OpsContext);
  if (!ctx) throw new Error("useOps harus dipakai di dalam OpsDataProvider");
  return ctx;
}

// ---------------------------------------------------------------- portal
interface PortalState extends FlashState {
  data: PortalData | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const PortalContext = createContext<PortalState | null>(null);

export function PortalDataProvider({ clientParam, children }: { clientParam?: string; children: ReactNode }) {
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const f = useFlash();

  const reload = useCallback(async () => {
    try {
      setError(null);
      const query = clientParam ? `?client=${encodeURIComponent(clientParam)}` : "";
      const res = await apiGet<PortalData>(`/api/portal/data${query}`);
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat portal.");
    } finally {
      setLoading(false);
    }
  }, [clientParam]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo<PortalState>(() => ({ data, loading, error, reload, ...f }), [data, loading, error, reload, f]);
  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalState {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal harus dipakai di dalam PortalDataProvider");
  return ctx;
}
