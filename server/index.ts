import { Hono } from "hono";
import api from "./api";
import { createDb, type AppEnv } from "./lib/db";
import { getSessionUser } from "./lib/auth";

/**
 * Satu Worker untuk semuanya:
 * - /api/*  -> JSON API (Hono + D1 + Drizzle), sesi cookie httpOnly `diurus_session`
 * - sisanya -> aset statis hasil build React (folder ./dist) dengan fallback SPA
 *              (lihat wrangler.jsonc: assets.not_found_handling = single-page-application)
 */
const app = new Hono<AppEnv>();

app.use("/api/*", async (c, next) => {
  const db = createDb(c.env.DB);
  c.set("db", db);
  c.set("user", await getSessionUser(c, db));
  await next();
});

app.route("/api", api);

app.notFound((c) => c.json({ error: "Endpoint tidak ditemukan." }, 404));

app.onError((err, c) => {
  console.error("API error:", err);
  return c.json({ error: "Terjadi kesalahan di server." }, 500);
});

export default app;
