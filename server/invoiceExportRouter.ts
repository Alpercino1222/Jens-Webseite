import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { generateInvoicePDF, generateInvoiceWord, InvoiceData } from "./invoiceExport";
import { getInvoiceWithDetails } from "./invoiceDb";

export const invoiceExportRouter = router({
  /**
   * Exportiere Rechnung als PDF
   */
  exportPDF: protectedProcedure
    .input(z.object({ invoiceId: z.number() }))
    .query(async ({ input }) => {
      const invoice = await getInvoiceWithDetails(input.invoiceId);
      if (!invoice) {
        throw new Error("Invoice not found");
      }

      const invoiceData: InvoiceData = {
        invoiceNumber: invoice.invoiceNumber,
        invoiceDate: invoice.invoiceDate,
        dueDate: invoice.dueDate,
        customerName: invoice.customerName,
        customerEmail: invoice.customerEmail,
        customerPhone: invoice.customerPhone || undefined,
        customerPostalCode: invoice.customerPostalCode,
        customerCity: invoice.customerCity,
        lineItems: invoice.lineItems,
        subtotal: invoice.subtotal,
        tax: invoice.tax,
        total: invoice.total,
        notes: invoice.notes || undefined,
        paymentTerms: invoice.paymentTerms || undefined,
      };

      const pdfBuffer = generateInvoicePDF(invoiceData);
      const base64 = pdfBuffer.toString("base64");

      return {
        success: true,
        data: base64,
        filename: `Rechnung-${invoice.invoiceNumber}.pdf`,
        mimeType: "application/pdf",
      };
    }),

  /**
   * Exportiere Rechnung als Word
   */
  exportWord: protectedProcedure
    .input(z.object({ invoiceId: z.number() }))
    .mutation(async ({ input }) => {
      const invoice = await getInvoiceWithDetails(input.invoiceId);
      if (!invoice) {
        throw new Error("Invoice not found");
      }

      const invoiceData: InvoiceData = {
        invoiceNumber: invoice.invoiceNumber,
        invoiceDate: invoice.invoiceDate,
        dueDate: invoice.dueDate,
        customerName: invoice.customerName,
        customerEmail: invoice.customerEmail,
        customerPhone: invoice.customerPhone || undefined,
        customerPostalCode: invoice.customerPostalCode,
        customerCity: invoice.customerCity,
        lineItems: invoice.lineItems,
        subtotal: invoice.subtotal,
        tax: invoice.tax,
        total: invoice.total,
        notes: invoice.notes || undefined,
        paymentTerms: invoice.paymentTerms || undefined,
      };

      const wordBuffer = await generateInvoiceWord(invoiceData);
      const base64 = wordBuffer.toString("base64");

      return {
        success: true,
        data: base64,
        filename: `Rechnung-${invoice.invoiceNumber}.docx`,
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      };
    }),
});
