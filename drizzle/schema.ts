import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).unique(),
  /** Passwort-Hash für E-Mail/Passwort Login (bcrypt) */
  passwordHash: varchar("passwordHash", { length: 255 }),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "editor", "viewer"]).default("user").notNull(),
  // Mitarbeiter-Verwaltung
  invitedBy: int("invitedBy"), // ID des Admins, der den Benutzer eingeladen hat
  invitationStatus: mysqlEnum("invitationStatus", ["pending", "accepted", "rejected"]).default("accepted").notNull(),
  invitationToken: varchar("invitationToken", { length: 255 }), // Token fuer Einladungs-Link
  invitationExpiry: timestamp("invitationExpiry"), // Ablaufdatum der Einladung
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Request Status Enum
export const requestStatusEnum = mysqlEnum("status", [
  "neu",
  "in_bearbeitung",
  "angebot_gesendet",
  "abgelehnt",
  "erledigt"
]);

// Angebotsanfragen Tabelle
export const requests = mysqlTable("requests", {
  id: int("id").autoincrement().primaryKey(),
  
  // Dienstleistungen (als JSON gespeichert)
  services: text("services").notNull(), // JSON array of ServiceType
  
  // Gebäudereinigung Details (optional, als JSON)
  cleaningDetails: text("cleaningDetails"), // JSON
  
  // Garten Details (optional, als JSON)
  gardenDetails: text("gardenDetails"), // JSON
  
  // Entrümpelung Details (optional, als JSON)
  clearanceDetails: text("clearanceDetails"), // JSON
  
  // Standort
  postalCode: varchar("postalCode", { length: 10 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  timeFrame: varchar("timeFrame", { length: 50 }).notNull(),
  
  // Kontaktdaten
  contactName: varchar("contactName", { length: 200 }).notNull(),
  contactEmail: varchar("contactEmail", { length: 320 }).notNull(),
  contactPhone: varchar("contactPhone", { length: 50 }),
  additionalNotes: text("additionalNotes"),
  
  // Hochgeladene Fotos (als JSON Array von URLs)
  photoUrls: text("photoUrls"), // JSON array of photo URLs
  
  // Status und interne Verwaltung
  status: requestStatusEnum.default("neu").notNull(),
  internalNote: text("internalNote"),
  
  // Follow-up Tracking
  statusChangedAt: timestamp("statusChangedAt").defaultNow().notNull(),
  followUpSentAt: timestamp("followUpSentAt"),
  reviewRequestSentAt: timestamp("reviewRequestSentAt"),
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Request = typeof requests.$inferSelect;
export type InsertRequest = typeof requests.$inferInsert;
export type RequestStatus = "neu" | "in_bearbeitung" | "angebot_gesendet" | "abgelehnt" | "erledigt";

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  neu: "Neu",
  in_bearbeitung: "In Bearbeitung",
  angebot_gesendet: "Angebot gesendet",
  abgelehnt: "Abgelehnt",
  erledigt: "Erledigt",
};

// Rechnungen Tabelle
export const invoices = mysqlTable("invoices", {
  id: int("id").autoincrement().primaryKey(),
  requestId: int("requestId").notNull(),
  invoiceNumber: varchar("invoiceNumber", { length: 50 }).notNull().unique(),
  invoiceDate: timestamp("invoiceDate").defaultNow().notNull(),
  dueDate: timestamp("dueDate").notNull(),
  customerName: varchar("customerName", { length: 200 }).notNull(),
  customerEmail: varchar("customerEmail", { length: 320 }).notNull(),
  customerPhone: varchar("customerPhone", { length: 50 }),
  customerPostalCode: varchar("customerPostalCode", { length: 10 }).notNull(),
  customerCity: varchar("customerCity", { length: 100 }).notNull(),
  lineItems: text("lineItems").notNull(),
  subtotal: int("subtotal").notNull(),
  tax: int("tax").notNull(),
  total: int("total").notNull(),
  notes: text("notes"),
  paymentTerms: varchar("paymentTerms", { length: 255 }),
  status: mysqlEnum("invoiceStatus", ["draft", "sent", "paid", "cancelled"]).default("draft").notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = typeof invoices.$inferInsert;
export type InvoiceStatus = "draft" | "sent" | "paid" | "cancelled";

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: "Entwurf",
  sent: "Versendet",
  paid: "Bezahlt",
  cancelled: "Storniert",
};
