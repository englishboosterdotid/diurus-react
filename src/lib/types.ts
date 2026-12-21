export type Role = "ops" | "client";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  clientId: string | null;
}

export interface TierDef {
  name: string;
  price: number;
  desc: string;
  popular?: boolean;
}

export interface VerticalPack {
  id: string;
  label: string;
  tag: string;
  tone: string;
  group: "core" | "rekomendasi" | "diminta";
  badge: string;
  desc: string;
  customerNoun: string;
  heroNoun: string;
  pillars: string[];
  recallRules: string[];
  channels: string;
  forbidden: string[];
  disclaimer: string;
  complianceNote: string;
  pricing: TierDef[];
  pilot: number;
  founding: number;
  score?: number;
  note?: string;
}

export interface Client {
  id: string;
  name: string;
  vertical: string;
  city: string;
  tier: string;
  stage: string;
  health: string;
  mrr: number;
  since: string;
  contactName: string;
  contactRole: string;
  branches: number;
  patients: number;
  tone: string;
  note: string;
  contentPublished: number;
  contentTarget: number;
  newReviews: number;
  rating: number;
  waClicks: number;
  waChats: number;
  recallBooked: number;
  recallAttended: number;
  recovered: number;
  ala: number;
  recallDue: number;
  recallContacted: number;
  recallReplied: number;
}

export interface ContentItem {
  id: string;
  clientId: string;
  title: string;
  pillar: string;
  format: string;
  channels: string;
  status: string;
  date: string;
  caption: string;
  compliance: string;
  rawVideo: number;
  feedback: string | null;
  reminded: number;
}

export interface Review {
  id: string;
  clientId: string;
  author: string;
  rating: number;
  date: string;
  text: string;
  replied: number;
  draftReply: string;
}

export interface RecallPatient {
  id: string;
  clientId: string;
  name: string;
  treatment: string;
  lastVisit: string;
  dueDate: string;
  status: string;
  value: number;
}

export interface Task {
  id: string;
  label: string;
  clientId: string | null;
  due: string;
  done: number;
  priority: string;
}

export interface Lead {
  id: string;
  clinic: string;
  vertical: string;
  city: string;
  score: number;
  leak: number;
  status: string;
  date: string;
  contactWa: string;
  detail: string;
}

export interface Booking {
  id: string;
  clientId: string;
  name: string;
  service: string;
  source: string;
  value: number;
  bookingDate: string;
  visitDate: string;
  status: string;
  note: string;
  createdBy: string;
}

export interface OpsData {
  clients: Client[];
  content: ContentItem[];
  tasks: Task[];
  leads: Lead[];
  patients: RecallPatient[];
  reviews: Review[];
  bookings: Booking[];
}

export interface PortalData {
  user: User;
  client: Client;
  allClients: Client[];
  content: ContentItem[];
  reviews: Review[];
  patients: RecallPatient[];
  bookings: Booking[];
}

export interface AuditInput {
  clinic: string;
  vertical: string;
  city: string;
  patients: number;
  ticket: number;
  rating: number;
  reviews: number;
  lastPost: "minggu" | "bulan" | "lebih" | "tidak";
  reply: "semua" | "sebagian" | "jarang";
  overdue: number;
  recall: "terjadwal" | "rutin" | "manual" | "tidak";
  wa: "cepat" | "jam" | "hari" | "tidak";
  contactWa?: string;
}

export interface AuditDim {
  key: string;
  label: string;
  score: number;
  weight: number;
}

export interface AuditResult {
  dims: AuditDim[];
  total: number;
  overdueCount: number;
  leak: number;
  grade: { label: string; tone: "green" | "blue" | "amber" | "red"; color: string; note: string };
  priorities: AuditDim[];
}

export interface AuditResponse {
  id: string;
  clinic: string;
  city: string;
  vertical: string;
  input: AuditInput;
  result: AuditResult;
  date: string;
}
