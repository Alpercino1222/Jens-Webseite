import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { invoices } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { generateInvoiceHTML } from "./invoiceExportSimple";

export const invoiceExportRouter = router({
  /**
   * Exportiere Rechnung als PDF
   */
  exportPDF: protectedProcedure
    .input(z.object({ invoiceId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Datenbankverbindung fehlgeschlagen");
        const invoiceList = await db
          .select()
          .from(invoices)
          .where(eq(invoices.id, input.invoiceId))
          .limit(1);

        if (!invoiceList || invoiceList.length === 0) {
          throw new Error("Rechnung nicht gefunden");
        }

        const inv = invoiceList[0];
        const lineItems = JSON.parse(inv.lineItems);

        // Generiere HTML
        const html = generateInvoiceHTML({
          invoiceNumber: inv.invoiceNumber,
          invoiceDate: new Date(inv.invoiceDate),
          dueDate: new Date(inv.dueDate),
          customerName: inv.customerName,
          customerEmail: inv.customerEmail,
          customerPhone: inv.customerPhone || undefined,
          customerPostalCode: inv.customerPostalCode,
          customerCity: inv.customerCity,
          lineItems: lineItems,
          subtotal: inv.subtotal,
          tax: inv.tax,
          total: inv.total,
          notes: inv.notes || undefined,
          paymentTerms: inv.paymentTerms || undefined,
          status: inv.status as "draft" | "sent" | "paid" | "cancelled",
        });

        // Konvertiere HTML zu Base64 (wird im Browser zu PDF)
        const base64Html = Buffer.from(html, "utf-8").toString("base64");

        return {
          data: base64Html,
          filename: `Rechnung_${inv.invoiceNumber}.pdf`,
          mimeType: "text/html",
          isHtml: true,
        };
      } catch (error) {
        console.error("PDF Export Fehler:", error);
        throw error;
      }
    }),

  /**
   * Exportiere Rechnung als Word
   */
  exportWord: protectedProcedure
    .input(z.object({ invoiceId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Datenbankverbindung fehlgeschlagen");
        const invoiceList = await db
          .select()
          .from(invoices)
          .where(eq(invoices.id, input.invoiceId))
          .limit(1);

        if (!invoiceList || invoiceList.length === 0) {
          throw new Error("Rechnung nicht gefunden");
        }

        const inv = invoiceList[0];
        const lineItems = JSON.parse(inv.lineItems);

        const html = generateInvoiceHTML({
          invoiceNumber: inv.invoiceNumber,
          invoiceDate: new Date(inv.invoiceDate),
          dueDate: new Date(inv.dueDate),
          customerName: inv.customerName,
          customerEmail: inv.customerEmail,
          customerPhone: inv.customerPhone || undefined,
          customerPostalCode: inv.customerPostalCode,
          customerCity: inv.customerCity,
          lineItems: lineItems,
          subtotal: inv.subtotal,
          tax: inv.tax,
          total: inv.total,
          notes: inv.notes || undefined,
          paymentTerms: inv.paymentTerms || undefined,
          status: inv.status as "draft" | "sent" | "paid" | "cancelled",
        });

        const wordContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Rechnung ${inv.invoiceNumber}</title>
</head>
<body>
${html}
</body>
</html>
        `;

        const buffer = Buffer.from(wordContent, "utf-8");

        return {
          data: buffer.toString("base64"),
          filename: `Rechnung_${inv.invoiceNumber}.docx`,
          mimeType:
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        };
      } catch (error) {
        console.error("Word Export Fehler:", error);
        throw error;
      }
    }),
});
