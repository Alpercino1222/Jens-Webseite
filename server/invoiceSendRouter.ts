import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { invoices } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { sendInvoiceEmail, sendPaymentReminderEmail } from "./invoiceEmailService";

export const invoiceSendRouter = router({
  /**
   * Versende Rechnung per E-Mail und aktualisiere Status
   */
  sendInvoice: protectedProcedure
    .input(z.object({ invoiceId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Datenbankverbindung fehlgeschlagen");

        // Hole Rechnung
        const invoiceList = await db
          .select()
          .from(invoices)
          .where(eq(invoices.id, input.invoiceId))
          .limit(1);

        if (!invoiceList || invoiceList.length === 0) {
          throw new Error("Rechnung nicht gefunden");
        }

        const invoice = invoiceList[0];

        // Sende E-Mail
        const emailSent = await sendInvoiceEmail({
          invoiceNumber: invoice.invoiceNumber,
          customerName: invoice.customerName,
          customerEmail: invoice.customerEmail,
          total: invoice.total,
          dueDate: new Date(invoice.dueDate),
        });

        if (!emailSent) {
          throw new Error("E-Mail konnte nicht versendet werden");
        }

        // Aktualisiere Status auf "sent"
        await db
          .update(invoices)
          .set({
            status: "sent",
            updatedAt: new Date(),
          })
          .where(eq(invoices.id, input.invoiceId));

        return {
          success: true,
          message: "Rechnung erfolgreich versendet",
        };
      } catch (error) {
        console.error("Fehler beim Rechnungsversand:", error);
        throw error;
      }
    }),

  /**
   * Markiere Rechnung als bezahlt
   */
  markAsPaid: protectedProcedure
    .input(z.object({ invoiceId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Datenbankverbindung fehlgeschlagen");

        await db
          .update(invoices)
          .set({
            status: "paid",
            updatedAt: new Date(),
          })
          .where(eq(invoices.id, input.invoiceId));

        return {
          success: true,
          message: "Rechnung als bezahlt markiert",
        };
      } catch (error) {
        console.error("Fehler beim Markieren als bezahlt:", error);
        throw error;
      }
    }),

  /**
   * Sende Zahlungserinnerung
   */
  sendReminder: protectedProcedure
    .input(z.object({ invoiceId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Datenbankverbindung fehlgeschlagen");

        // Hole Rechnung
        const invoiceList = await db
          .select()
          .from(invoices)
          .where(eq(invoices.id, input.invoiceId))
          .limit(1);

        if (!invoiceList || invoiceList.length === 0) {
          throw new Error("Rechnung nicht gefunden");
        }

        const invoice = invoiceList[0];

        // Sende Erinnerungs-E-Mail
        const emailSent = await sendPaymentReminderEmail({
          invoiceNumber: invoice.invoiceNumber,
          customerName: invoice.customerName,
          customerEmail: invoice.customerEmail,
          total: invoice.total,
          dueDate: new Date(invoice.dueDate),
        });

        if (!emailSent) {
          throw new Error("Erinnerungs-E-Mail konnte nicht versendet werden");
        }

        // Aktualisiere updatedAt
        await db
          .update(invoices)
          .set({
            updatedAt: new Date(),
          })
          .where(eq(invoices.id, input.invoiceId));

        return {
          success: true,
          message: "Zahlungserinnerung versendet",
        };
      } catch (error) {
        console.error("Fehler beim Versand der Zahlungserinnerung:", error);
        throw error;
      }
    }),
});
