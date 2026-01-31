import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  generateInvoiceNumber,
  createInvoiceFromRequest,
  getInvoiceWithDetails,
  updateInvoice,
  getInvoicesByRequestId,
  deleteInvoice,
  LineItem,
} from "./invoiceDb";
import { getDb } from "./db";
import { invoices } from "../drizzle/schema";
import { eq } from "drizzle-orm";

const LineItemSchema = z.object({
  description: z.string(),
  quantity: z.number().positive(),
  unitPrice: z.number().positive(),
  total: z.number().positive(),
});

export const invoiceRouter = router({
  /**
   * Erstelle neue Rechnung aus Anfrage
   */
  create: protectedProcedure
    .input(
      z.object({
        requestId: z.number(),
        lineItems: z.array(LineItemSchema),
        dueDate: z.date(),
        notes: z.string().optional(),
        paymentTerms: z.string().optional(),
        isKleinunternehmer: z.boolean().default(true),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const result = await createInvoiceFromRequest(
        input.requestId,
        ctx.user.id,
        input.lineItems,
        input.dueDate,
        input.notes,
        input.paymentTerms,
        input.isKleinunternehmer
      );

      return {
        success: true,
        invoiceId: result[0].insertId,
      };
    }),

  /**
   * Hole Rechnung mit Details
   */
  getById: protectedProcedure
    .input(z.object({ invoiceId: z.number() }))
    .query(async ({ input }) => {
      const invoice = await getInvoiceWithDetails(input.invoiceId);
      if (!invoice) {
        throw new Error("Invoice not found");
      }
      return invoice;
    }),

  /**
   * Hole alle Rechnungen für eine Anfrage
   */
  getByRequestId: protectedProcedure
    .input(z.object({ requestId: z.number() }))
    .query(async ({ input }) => {
      return await getInvoicesByRequestId(input.requestId);
    }),

  /**
   * Aktualisiere Rechnung
   */
  update: protectedProcedure
    .input(
      z.object({
        invoiceId: z.number(),
        lineItems: z.array(LineItemSchema).optional(),
        notes: z.string().optional(),
        paymentTerms: z.string().optional(),
        dueDate: z.date().optional(),
        status: z
          .enum(["draft", "sent", "paid", "cancelled"])
          .optional(),
      })
    )
    .mutation(async ({ input }) => {
      await updateInvoice(input.invoiceId, {
        lineItems: input.lineItems,
        notes: input.notes,
        paymentTerms: input.paymentTerms,
        dueDate: input.dueDate,
        status: input.status,
      });

      return { success: true };
    }),

  /**
   * Generiere Rechnungsnummer
   */
  generateNumber: protectedProcedure.query(async () => {
    const invoiceNumber = await generateInvoiceNumber();
    return { invoiceNumber };
  }),

  /**
   * Hole alle Rechnungen (fuer Archiv)
   */
  getAll: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    
    // Hole alle Rechnungen
    const allInvoices = await db.select().from(invoices);
    return allInvoices || [];
  }),

  /**
   * Loesche Rechnung
   */
  delete: protectedProcedure
    .input(z.object({ invoiceId: z.number() }))
    .mutation(async ({ input }) => {
      await deleteInvoice(input.invoiceId);
      return { success: true };
    }),
});
