import { Hono, type Context, type MiddlewareHandler } from "hono";
import { asc, desc, eq, sql } from "drizzle-orm";
import type { AppEnv } from "./lib/db";
import {
  createSession,
  destroySession,
  findUserByEmail,
  setSessionCookie,
  verifyPassword,
  type SessionUser,
} from "./lib/auth";
import {
  TODAY,
  STATUS_LABEL,
  bookings,
  clients,
  contentItems,
  leads,
  recallPatients,
  reviews,
  tasks,
  type BookingRow,
  type ClientRow,
} from "./lib/schema";
import { LEAD_STATUSES } from "./lib/tone";
import { AUDIT_DEFAULT, computeAudit, parseAuditForm, type AuditInput } from "./lib/audit";
import { BOOKING_STATUSES, bookingSource, isBookingSource } from "./lib/bookings";
import { VERTICALS, getVertical } from "./lib/verticals";

/**
 * JSON API untuk frontend React dalam satu proyek yang sama.
 * Backend Hono + D1 + Drizzle melayani /api/* dan aset SPA dari Worker yang sama.
 * Sesi memakai cookie httpOnly, jadi login di React berlaku untuk /dashboard & /portal.
 */
const api = new Hono<AppEnv>();

const CONTENT_STATUSES = ["draft", "review", "approval", "scheduled", "published"] as const;

function publicUser(u: SessionUser | null) {
  return u ? { id: u.id, email: u.email, name: u.name, role: u.role, clientId: u.clientId } : null;
}

async function readJson(c: Context<AppEnv>): Promise<Record<string, unknown>> {
  try {
    const body = await c.req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function s(body: Record<string, unknown>, key: string): string {
  const v = body[key];
  if (typeof v === "string") return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return "";
}

const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!c.get("user")) return c.json({ error: "Belum masuk. Silakan login dulu." }, 401);
  await next();
};

const requireOps: MiddlewareHandler<AppEnv> = async (c, next) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Belum masuk. Silakan login dulu." }, 401);
  if (user.role !== "ops") return c.json({ error: "Hanya untuk tim Diurus." }, 403);
  await next();
};

function parseBookingBody(body: Record<string, unknown>, createdBy: string) {
  const name = s(body, "name").trim().slice(0, 80);
  const service = s(body, "service").trim().slice(0, 100);
  const sourceRaw = s(body, "source");
  const source = isBookingSource(sourceRaw) ? sourceRaw : "lainnya";
  const valueRaw = Number(body.value);
  const value = Number.isFinite(valueRaw) ? Math.min(Math.max(Math.round(valueRaw), 0), 1_000_000_000) : 0;
  const visitRaw = s(body, "visitDate");
  const visitDate = /^\d{4}-\d{2}-\d{2}$/.test(visitRaw) ? visitRaw : TODAY;
  const note = s(body, "note").trim().slice(0, 200);
  return { name, service, source, value, visitDate, note, createdBy };
}

function newBookingId(): string {
  return `bk-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

function bookingStatusMessage(name: string, status: string): string {
  if (status === "attended") return `Booking ${name} ditandai hadir.`;
  if (status === "cancelled") return `Booking ${name} dibatalkan.`;
  return `Booking ${name} dibuka kembali.`;
}

async function portalData(c: Context<AppEnv>) {
  const user = c.get("user");
  const db = c.get("db");
  if (!user) return null;

  let allClients: ClientRow[] = [];
  let client: ClientRow | undefined;
  if (user.role === "ops") {
    allClients = await db.select().from(clients).orderBy(asc(clients.name));
    const requested = c.req.query("client");
    client = allClients.find((x) => x.id === requested) ?? allClients.find((x) => x.id === "senyum-sehat") ?? allClients[0];
  } else {
    const rows = await db.select().from(clients).where(eq(clients.id, user.clientId ?? "")).limit(1);
    client = rows[0];
  }
  if (!client) return null;

  const [content, reviewRows, patients, bookingRows] = await Promise.all([
    db.select().from(contentItems).where(eq(contentItems.clientId, client.id)).orderBy(asc(contentItems.date)),
    db.select().from(reviews).where(eq(reviews.clientId, client.id)).orderBy(desc(reviews.date)),
    db.select().from(recallPatients).where(eq(recallPatients.clientId, client.id)).orderBy(asc(recallPatients.dueDate)),
    db.select().from(bookings).where(eq(bookings.clientId, client.id)).orderBy(desc(bookings.visitDate)),
  ]);
  return { client, allClients, content, reviews: reviewRows, patients, bookings: bookingRows };
}

// ---------------------------------------------------------------------------
// Publik & auth
// ---------------------------------------------------------------------------

api.get("/verticals", (c) => c.json({ verticals: VERTICALS }));

api.get("/me", (c) => c.json({ user: publicUser(c.get("user")) }));

api.post("/login", async (c) => {
  const db = c.get("db");
  const body = await readJson(c);
  const email = s(body, "email").trim().toLowerCase();
  const password = s(body, "password");
  const user = await findUserByEmail(db, email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return c.json({ error: "Email atau password salah." }, 401);
  }
  const { token, expiresAt } = await createSession(db, user.id);
  setSessionCookie(c, token, expiresAt);
  return c.json({
    user: publicUser({ id: user.id, email: user.email, name: user.name, role: user.role, clientId: user.clientId }),
  });
});

api.post("/logout", async (c) => {
  await destroySession(c, c.get("db"));
  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Audit gratis
// ---------------------------------------------------------------------------

api.post("/audit", async (c) => {
  const db = c.get("db");
  const body = await readJson(c);
  const form: Record<string, string> = {};
  for (const key of Object.keys(body)) form[key] = s(body, key);
  const input = parseAuditForm(form);
  if (!input.clinic) return c.json({ error: "Nama usaha wajib diisi." }, 400);

  const result = computeAudit(input);
  const existing = await db
    .select()
    .from(leads)
    .where(sql`lower(${leads.clinic}) = ${input.clinic.toLowerCase()}`)
    .limit(1);

  let id: string;
  if (existing[0]) {
    id = existing[0].id;
    await db
      .update(leads)
      .set({
        vertical: input.vertical,
        city: input.city,
        score: result.total,
        leak: result.leak,
        date: TODAY,
        contactWa: input.contactWa ?? "",
        detail: JSON.stringify(input),
      })
      .where(eq(leads.id, id));
  } else {
    id = `ld-${Date.now().toString(36)}`;
    await db.insert(leads).values({
      id,
      clinic: input.clinic,
      vertical: input.vertical,
      city: input.city,
      score: result.total,
      leak: result.leak,
      status: "Baru masuk",
      date: TODAY,
      contactWa: input.contactWa ?? "",
      detail: JSON.stringify(input),
    });
  }
  return c.json({ id });
});

api.get("/audit/:id", async (c) => {
  const rows = await c.get("db").select().from(leads).where(eq(leads.id, c.req.param("id"))).limit(1);
  const lead = rows[0];
  if (!lead) return c.json({ error: "Hasil audit tidak ditemukan." }, 404);
  let parsed: Partial<AuditInput> = {};
  try {
    parsed = JSON.parse(lead.detail) as Partial<AuditInput>;
  } catch {
    parsed = {};
  }
  const input: AuditInput = {
    ...AUDIT_DEFAULT,
    ...parsed,
    clinic: lead.clinic,
    vertical: getVertical(lead.vertical).id,
    city: lead.city,
  };
  const result = computeAudit(input);
  return c.json({
    id: lead.id,
    clinic: lead.clinic,
    city: lead.city,
    vertical: input.vertical,
    input,
    result,
    date: lead.date,
  });
});

// ---------------------------------------------------------------------------
// Ops Console
// ---------------------------------------------------------------------------

api.get("/ops/data", requireOps, async (c) => {
  const db = c.get("db");
  const [clientRows, content, taskRows, leadRows, patientRows, reviewRows, bookingRows] = await Promise.all([
    db.select().from(clients).orderBy(desc(clients.mrr)),
    db.select().from(contentItems).orderBy(asc(contentItems.date)),
    db.select().from(tasks).orderBy(asc(tasks.due)),
    db.select().from(leads).orderBy(desc(leads.date)),
    db.select().from(recallPatients).orderBy(asc(recallPatients.dueDate)),
    db.select().from(reviews).orderBy(desc(reviews.date)),
    db.select().from(bookings).orderBy(desc(bookings.visitDate)),
  ]);
  return c.json({
    clients: clientRows,
    content,
    tasks: taskRows,
    leads: leadRows,
    patients: patientRows,
    reviews: reviewRows,
    bookings: bookingRows,
  });
});

api.post("/ops/content/:id/status", requireOps, async (c) => {
  const db = c.get("db");
  const body = await readJson(c);
  const status = s(body, "status");
  if (!(CONTENT_STATUSES as readonly string[]).includes(status)) {
    return c.json({ error: "Status konten tidak dikenal." }, 400);
  }
  const id = c.req.param("id");
  const rows = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
  const item = rows[0];
  if (!item) return c.json({ error: "Konten tidak ditemukan." }, 404);

  const patch: { status: string; reminded?: number; feedback?: string | null } = { status };
  if (status === "approval") {
    patch.reminded = 0;
    patch.feedback = null;
  }
  if (status === "review") patch.reminded = 0;
  await db.update(contentItems).set(patch).where(eq(contentItems.id, id));

  if (status === "published" && item.status !== "published") {
    await db
      .update(clients)
      .set({ contentPublished: sql`${clients.contentPublished} + 1` })
      .where(eq(clients.id, item.clientId));
  } else if (status !== "published" && item.status === "published") {
    await db
      .update(clients)
      .set({ contentPublished: sql`max(0, ${clients.contentPublished} - 1)` })
      .where(eq(clients.id, item.clientId));
  }

  const label = STATUS_LABEL[status as keyof typeof STATUS_LABEL] ?? status;
  return c.json({ ok: true, message: `“${item.title}” dipindahkan ke ${label}.` });
});

api.post("/ops/approvals/:id/remind", requireOps, async (c) => {
  const db = c.get("db");
  const id = c.req.param("id");
  const rows = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
  if (!rows[0]) return c.json({ error: "Konten tidak ditemukan." }, 404);
  await db.update(contentItems).set({ reminded: 1 }).where(eq(contentItems.id, id));
  return c.json({ ok: true, reminded: true, message: "Pengingat klien ditandai terkirim via WhatsApp." });
});

api.post("/ops/tasks/:id/toggle", requireOps, async (c) => {
  const db = c.get("db");
  const id = c.req.param("id");
  const rows = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
  const task = rows[0];
  if (!task) return c.json({ error: "Tugas tidak ditemukan." }, 404);
  const next = task.done ? 0 : 1;
  await db.update(tasks).set({ done: next }).where(eq(tasks.id, id));
  return c.json({ ok: true, done: next === 1, message: next ? "Tugas ditandai selesai." : "Tugas dibuka kembali." });
});

api.post("/ops/leads/:id/status", requireOps, async (c) => {
  const db = c.get("db");
  const body = await readJson(c);
  const status = s(body, "status");
  if (!(LEAD_STATUSES as readonly string[]).includes(status)) {
    return c.json({ error: "Status lead tidak dikenal." }, 400);
  }
  const id = c.req.param("id");
  const rows = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  if (!rows[0]) return c.json({ error: "Lead tidak ditemukan." }, 404);
  await db.update(leads).set({ status }).where(eq(leads.id, id));
  return c.json({ ok: true, message: `Status lead ${rows[0].clinic} diperbarui ke “${status}”.` });
});

api.post("/ops/bookings", requireOps, async (c) => {
  const user = c.get("user")!;
  const db = c.get("db");
  const body = await readJson(c);
  const clientId = s(body, "clientId");
  const rows = clientId ? await db.select().from(clients).where(eq(clients.id, clientId)).limit(1) : [];
  if (!rows[0]) return c.json({ error: "Klien tidak ditemukan." }, 404);
  const data = parseBookingBody(body, user.name);
  if (!data.name || !data.service) return c.json({ error: "Nama pelanggan dan layanan wajib diisi." }, 400);
  const booking: BookingRow = {
    id: newBookingId(),
    clientId,
    bookingDate: TODAY,
    status: "booked",
    ...data,
  };
  await db.insert(bookings).values(booking);
  return c.json({ ok: true, booking, message: `Booking ${data.name} (${bookingSource(data.source).label}) dicatat.` });
});

api.post("/ops/bookings/:id/status", requireOps, async (c) => {
  const db = c.get("db");
  const body = await readJson(c);
  const status = s(body, "status");
  const id = c.req.param("id");
  const rows = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
  const bk = rows[0];
  if (!bk) return c.json({ error: "Booking tidak ditemukan." }, 404);
  if (!(BOOKING_STATUSES as readonly string[]).includes(status)) {
    return c.json({ error: "Status booking tidak dikenal." }, 400);
  }
  await db.update(bookings).set({ status }).where(eq(bookings.id, id));
  return c.json({ ok: true, message: bookingStatusMessage(bk.name, status) });
});

// ---------------------------------------------------------------------------
// Portal klien (klien login hanya melihat datanya; ops boleh pratinjau ?client=)
// ---------------------------------------------------------------------------

api.get("/portal/data", requireAuth, async (c) => {
  const data = await portalData(c);
  if (!data) return c.json({ error: "Data klien tidak ditemukan." }, 404);
  return c.json({ user: publicUser(c.get("user")), ...data });
});

api.post("/portal/approvals/:id/approve", requireAuth, async (c) => {
  const user = c.get("user")!;
  const db = c.get("db");
  const id = c.req.param("id");
  const rows = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
  const item = rows[0];
  if (!item || (user.role === "client" && item.clientId !== user.clientId)) {
    return c.json({ error: "Konten tidak ditemukan." }, 404);
  }
  await db.update(contentItems).set({ status: "scheduled", reminded: 0, feedback: null }).where(eq(contentItems.id, id));
  return c.json({ ok: true, message: "Konten disetujui dan otomatis masuk jadwal terbit." });
});

api.post("/portal/approvals/:id/reject", requireAuth, async (c) => {
  const user = c.get("user")!;
  const db = c.get("db");
  const body = await readJson(c);
  const id = c.req.param("id");
  const rows = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
  const item = rows[0];
  if (!item || (user.role === "client" && item.clientId !== user.clientId)) {
    return c.json({ error: "Konten tidak ditemukan." }, 404);
  }
  const note = s(body, "note").trim().slice(0, 1000);
  await db
    .update(contentItems)
    .set({ status: "review", feedback: note || "Minta revisi dari klien.", reminded: 0 })
    .where(eq(contentItems.id, id));
  return c.json({ ok: true, message: "Catatan revisi terkirim. Tim Diurus akan mengerjakan revisinya." });
});

api.post("/portal/reviews/:id/reply", requireAuth, async (c) => {
  const user = c.get("user")!;
  const db = c.get("db");
  const body = await readJson(c);
  const id = c.req.param("id");
  const rows = await db.select().from(reviews).where(eq(reviews.id, id)).limit(1);
  const review = rows[0];
  if (!review || (user.role === "client" && review.clientId !== user.clientId)) {
    return c.json({ error: "Review tidak ditemukan." }, 404);
  }
  const reply = s(body, "reply").trim().slice(0, 2000);
  if (!reply) return c.json({ error: "Balasan tidak boleh kosong." }, 400);
  await db.update(reviews).set({ replied: 1, draftReply: reply }).where(eq(reviews.id, id));
  return c.json({ ok: true, message: `Balasan untuk ${review.author} terkirim ke Google Business Profile.` });
});

api.post("/portal/bookings", requireAuth, async (c) => {
  const user = c.get("user")!;
  const db = c.get("db");
  const body = await readJson(c);
  let clientId: string | null = null;
  if (user.role === "ops") {
    const requested = s(body, "client") || c.req.query("client") || "";
    if (requested) {
      const rows = await db.select({ id: clients.id }).from(clients).where(eq(clients.id, requested)).limit(1);
      clientId = rows[0]?.id ?? null;
    }
  } else {
    clientId = user.clientId;
  }
  if (!clientId) return c.json({ error: "Data klien tidak ditemukan." }, 404);
  const data = parseBookingBody(body, `${user.role === "ops" ? "ops" : "klien"}:${user.name}`);
  if (!data.name || !data.service) return c.json({ error: "Nama pelanggan dan layanan wajib diisi." }, 400);
  const booking: BookingRow = {
    id: newBookingId(),
    clientId,
    bookingDate: TODAY,
    status: "booked",
    ...data,
  };
  await db.insert(bookings).values(booking);
  return c.json({ ok: true, booking, message: `Booking ${data.name} (${bookingSource(data.source).label}) tercatat.` });
});

api.post("/portal/bookings/:id/status", requireAuth, async (c) => {
  const user = c.get("user")!;
  const db = c.get("db");
  const body = await readJson(c);
  const status = s(body, "status");
  const id = c.req.param("id");
  const rows = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
  const bk = rows[0];
  if (!bk || (user.role === "client" && bk.clientId !== user.clientId)) {
    return c.json({ error: "Booking tidak ditemukan." }, 404);
  }
  if (!(BOOKING_STATUSES as readonly string[]).includes(status)) {
    return c.json({ error: "Status booking tidak dikenal." }, 400);
  }
  await db.update(bookings).set({ status }).where(eq(bookings.id, id));
  return c.json({ ok: true, message: bookingStatusMessage(bk.name, status) });
});

export default api;
