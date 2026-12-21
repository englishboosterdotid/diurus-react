import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role", { enum: ["ops", "client"] }).notNull(),
  clientId: text("client_id"),
  passwordHash: text("password_hash").notNull(),
  createdAt: text("created_at").notNull(),
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  expiresAt: text("expires_at").notNull(),
});

export const clients = sqliteTable("clients", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  vertical: text("vertical").notNull(),
  city: text("city").notNull(),
  tier: text("tier").notNull(),
  stage: text("stage").notNull(),
  health: text("health").notNull(),
  mrr: integer("mrr").notNull().default(0),
  since: text("since").notNull(),
  contactName: text("contact_name").notNull(),
  contactRole: text("contact_role").notNull(),
  branches: integer("branches").notNull().default(1),
  patients: integer("patients").notNull().default(0),
  tone: text("tone").notNull(),
  note: text("note").notNull().default(""),
  contentPublished: integer("content_published").notNull().default(0),
  contentTarget: integer("content_target").notNull().default(0),
  newReviews: integer("new_reviews").notNull().default(0),
  rating: real("rating").notNull().default(0),
  waClicks: integer("wa_clicks").notNull().default(0),
  waChats: integer("wa_chats").notNull().default(0),
  recallBooked: integer("recall_booked").notNull().default(0),
  recallAttended: integer("recall_attended").notNull().default(0),
  recovered: integer("recovered").notNull().default(0),
  ala: integer("ala").notNull().default(0),
  recallDue: integer("recall_due").notNull().default(0),
  recallContacted: integer("recall_contacted").notNull().default(0),
  recallReplied: integer("recall_replied").notNull().default(0),
});

export const contentItems = sqliteTable("content_items", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull(),
  title: text("title").notNull(),
  pillar: text("pillar").notNull(),
  format: text("format").notNull(),
  channels: text("channels").notNull(),
  status: text("status").notNull(),
  date: text("date").notNull(),
  caption: text("caption").notNull(),
  compliance: text("compliance").notNull().default("ok"),
  rawVideo: integer("raw_video").notNull().default(0),
  feedback: text("feedback"),
  reminded: integer("reminded").notNull().default(0),
});

export const reviews = sqliteTable("reviews", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull(),
  author: text("author").notNull(),
  rating: integer("rating").notNull(),
  date: text("date").notNull(),
  text: text("text").notNull(),
  replied: integer("replied").notNull().default(0),
  draftReply: text("draft_reply").notNull().default(""),
});

export const recallPatients = sqliteTable("recall_patients", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull(),
  name: text("name").notNull(),
  treatment: text("treatment").notNull(),
  lastVisit: text("last_visit").notNull(),
  dueDate: text("due_date").notNull(),
  status: text("status").notNull(),
  value: integer("value").notNull().default(0),
});

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  clientId: text("client_id"),
  due: text("due").notNull(),
  done: integer("done").notNull().default(0),
  priority: text("priority").notNull().default("normal"),
});

export const bookings = sqliteTable("bookings", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull(),
  name: text("name").notNull(),
  service: text("service").notNull(),
  source: text("source").notNull(),
  value: integer("value").notNull().default(0),
  bookingDate: text("booking_date").notNull(),
  visitDate: text("visit_date").notNull(),
  status: text("status").notNull().default("booked"),
  note: text("note").notNull().default(""),
  createdBy: text("created_by").notNull().default("ops"),
});

export const leads = sqliteTable("leads", {
  id: text("id").primaryKey(),
  clinic: text("clinic").notNull(),
  vertical: text("vertical").notNull(),
  city: text("city").notNull(),
  score: integer("score").notNull().default(0),
  leak: integer("leak").notNull().default(0),
  status: text("status").notNull().default("Baru masuk"),
  date: text("date").notNull(),
  contactWa: text("contact_wa").notNull().default(""),
  detail: text("detail").notNull().default("{}"),
});

export type UserRow = typeof users.$inferSelect;
export type ClientRow = typeof clients.$inferSelect;
export type ContentRow = typeof contentItems.$inferSelect;
export type ReviewRow = typeof reviews.$inferSelect;
export type RecallPatientRow = typeof recallPatients.$inferSelect;
export type TaskRow = typeof tasks.$inferSelect;
export type BookingRow = typeof bookings.$inferSelect;
export type LeadRow = typeof leads.$inferSelect;

export type ContentStatus = "draft" | "review" | "approval" | "scheduled" | "published";
export type RecallStatus = "due" | "contacted" | "replied" | "booked" | "attended";

export const STATUS_LABEL: Record<ContentStatus, string> = {
  draft: "Draft",
  review: "Review internal",
  approval: "Approval klien",
  scheduled: "Terjadwal",
  published: "Terbit",
};

export const RECALL_STATUS_LABEL: Record<RecallStatus, string> = {
  due: "Jatuh tempo",
  contacted: "Dihubungi",
  replied: "Membalas",
  booked: "Booking",
  attended: "Hadir",
};

export const HEALTH_LABEL: Record<string, string> = {
  green: "Sehat",
  amber: "Perlu perhatian",
  red: "Risiko churn",
};

export const TODAY = "2026-12-21";
