import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { eq } from "drizzle-orm";
import type { Database } from "./db";
import { sessions, users } from "./schema";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "ops" | "client";
  clientId: string | null;
}

const COOKIE_NAME = "diurus_session";
const SESSION_DAYS = 30;

function toHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return toHex(new Uint8Array(digest));
}

/**
 * Demo memakai SHA-256 + salt per pengguna agar login tetap di bawah batas
 * CPU 10 ms paket gratis Workers. Untuk produksi, ganti ke PBKDF2/scrypt
 * (Workers Paid) atau delegasikan ke Cloudflare Access / penyedia auth.
 */
export async function hashPassword(password: string, salt?: string): Promise<string> {
  const s = salt ?? toHex(crypto.getRandomValues(new Uint8Array(8)));
  return `sha256$${s}$${await sha256Hex(`${s}:${password}`)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "sha256" || !salt || !hash) return false;
  const candidate = await sha256Hex(`${salt}:${password}`);
  if (candidate.length !== hash.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) diff |= candidate.charCodeAt(i) ^ hash.charCodeAt(i);
  return diff === 0;
}

export async function createSession(db: Database, userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.insert(sessions).values({ id: token, userId, expiresAt: expires.toISOString() });
  return { token, expiresAt: expires };
}

export async function getSessionUser(c: Context, db: Database): Promise<SessionUser | null> {
  const token = getCookie(c, COOKIE_NAME);
  if (!token) return null;
  const rows = await db
    .select({
      userId: sessions.userId,
      expiresAt: sessions.expiresAt,
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      clientId: users.clientId,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.id, token))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt <= new Date().toISOString()) {
    await db.delete(sessions).where(eq(sessions.id, token));
    return null;
  }
  return { id: row.id, email: row.email, name: row.name, role: row.role, clientId: row.clientId ?? null };
}

export function setSessionCookie(c: Context, token: string, expiresAt: Date): void {
  const secure = new URL(c.req.url).protocol === "https:";
  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    secure,
    expires: expiresAt,
  });
}

export async function destroySession(c: Context, db: Database): Promise<void> {
  const token = getCookie(c, COOKIE_NAME);
  if (token) {
    await db.delete(sessions).where(eq(sessions.id, token));
  }
  deleteCookie(c, COOKIE_NAME, { path: "/" });
}

export async function findUserByEmail(db: Database, email: string) {
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase().trim()))
    .limit(1);
  return rows[0] ?? null;
}
