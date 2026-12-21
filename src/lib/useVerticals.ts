import { useEffect, useState } from "react";
import { apiGet } from "./api";
import type { VerticalPack } from "./types";

let cache: VerticalPack[] | null = null;

export function useVerticals() {
  const [verticals, setVerticals] = useState<VerticalPack[]>(cache ?? []);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cache) return;
    apiGet<{ verticals: VerticalPack[] }>("/api/verticals")
      .then((res) => {
        cache = res.verticals;
        setVerticals(res.verticals);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Gagal memuat data vertical."));
  }, []);

  return { verticals, error };
}
