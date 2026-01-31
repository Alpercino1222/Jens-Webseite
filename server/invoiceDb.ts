import { getDb } from "./db";
import { invoices, requests, Invoice, InsertInvoice } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number; // in Cent
  total: number; // in Cent
}

/**
 * Generiere eindeutige Rechnungsnummer
 */
export const generateInvoiceNumber = async (): Promise<string> => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  // Zähle Rechnungen von heute
  const todayInvoices = await db
    .select()
    .from(invoices);

  const sequence = String(todayInvoices.length + 1).padStart(3, "0");
  return `RG-${year}${month}${day}-${sequence}`;
};

/**
 * Erstelle Rechnung aus Anfrage
 */
export const createInvoiceFromRequest = async (
  requestId: number,
  userId: number,
  lineItems: LineItem[],
  dueDate: Date,
  notes?: string,
  paymentTerms?: string,
  isKleinunternehmer: boolean = true
) => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const request = await db
    .select()
    .from(requests)
    .where(eq(requests.id, requestId))
    .limit(1);

  if (!request || request.length === 0) {
    throw new Error("Request not found");
  }

  const req = request[0];
  const invoiceNumber = await generateInvoiceNumber();

  // Berechne Summen
  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
  // Kleinunternehmer: keine MwSt, sonst 19%
  const tax = isKleinunternehmer ? 0 : Math.round(subtotal * 0.19);
  const total = subtotal + tax;

  const invoice = await db.insert(invoices).values({
    requestId,
    invoiceNumber,
    invoiceDate: new Date(),
    dueDate,
    customerName: req.contactName,
    customerEmail: req.contactEmail,
    customerPhone: req.contactPhone || "",
    customerPostalCode: req.postalCode,
    customerCity: req.city,
    lineItems: JSON.stringify(lineItems),
    subtotal,
    tax,
    total,
    notes,
    paymentTerms,
    createdBy: userId,
  });

  return invoice;
};

/**
 * Hole Rechnung mit allen Details
 */
export const getInvoiceWithDetails = async (invoiceId: number) => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const invoice = await db
    .select()
    .from(invoices)
    .where(eq(invoices.id, invoiceId))
    .limit(1);

  if (!invoice || invoice.length === 0) {
    return null;
  }

  const inv = invoice[0];
  const lineItems: LineItem[] = JSON.parse(inv.lineItems);

  return {
    ...inv,
    lineItems,
  };
};

/**
 * Aktualisiere Rechnung
 */
export const updateInvoice = async (
  invoiceId: number,
  updates: {
    lineItems?: LineItem[];
    notes?: string;
    paymentTerms?: string;
    dueDate?: Date;
    status?: "draft" | "sent" | "paid" | "cancelled";
  }
) => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  let subtotal = 0;
  let tax = 0;
  let total = 0;

  if (updates.lineItems) {
    subtotal = updates.lineItems.reduce((sum, item) => sum + item.total, 0);
    tax = Math.round(subtotal * 0.19);
    total = subtotal + tax;
  }

  const updateData: any = {
    updatedAt: new Date(),
  };

  if (updates.lineItems) {
    updateData.lineItems = JSON.stringify(updates.lineItems);
    updateData.subtotal = subtotal;
    updateData.tax = tax;
    updateData.total = total;
  }

  if (updates.notes !== undefined) updateData.notes = updates.notes;
  if (updates.paymentTerms !== undefined)
    updateData.paymentTerms = updates.paymentTerms;
  if (updates.dueDate) updateData.dueDate = updates.dueDate;
  if (updates.status) updateData.status = updates.status;

  await db.update(invoices).set(updateData).where(eq(invoices.id, invoiceId));
};

/**
 * Hole alle Rechnungen für eine Anfrage
 */
export const getInvoicesByRequestId = async (requestId: number) => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(invoices)
    .where(eq(invoices.requestId, requestId));
};

/**
 * Lösche Rechnung
 */
export const deleteInvoice = async (invoiceId: number) => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(invoices).where(eq(invoices.id, invoiceId));
  return { success: true };
};
