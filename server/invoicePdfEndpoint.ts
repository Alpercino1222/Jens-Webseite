import { Router, Request, Response } from "express";
import { getDb } from "./db";
import { invoices } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { generateInvoiceHTML } from "./invoiceExportSimple";
import puppeteer, { Browser } from "puppeteer";

const router = Router();

/**
 * POST /api/invoice/pdf
 * Generiert eine PDF aus einer Rechnung und gibt sie als Download zurück
 */
router.post("/api/invoice/pdf", async (req: Request, res: Response) => {
  try {
    const { invoiceId } = req.body;

    // Validierung
    if (!invoiceId || typeof invoiceId !== "number") {
      return res.status(400).json({ error: "invoiceId erforderlich" });
    }

    // Rechnung aus DB laden
    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Datenbankverbindung fehlgeschlagen" });
    }

    const invoiceList = await db
      .select()
      .from(invoices)
      .where(eq(invoices.id, invoiceId))
      .limit(1);

    if (!invoiceList || invoiceList.length === 0) {
      return res.status(404).json({ error: "Rechnung nicht gefunden" });
    }

    const inv = invoiceList[0];
    const lineItems = JSON.parse(inv.lineItems);

    // HTML generieren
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

    // HTML zu PDF mit Puppeteer
    let browser: Browser | undefined;
    try {
      browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      const page = await browser!.newPage();
      await page.setContent(html, { waitUntil: "networkidle0" });

      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: {
          top: "10mm",
          right: "10mm",
          bottom: "10mm",
          left: "10mm",
        },
      });

      // Response Headers setzen
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="Rechnung_${inv.invoiceNumber}.pdf"`
      );
      res.setHeader("Content-Length", pdfBuffer.length);

      // PDF als Binary senden
      res.send(pdfBuffer);
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  } catch (error) {
    console.error("PDF Generation Fehler:", error);
    res.status(500).json({ error: "PDF konnte nicht generiert werden" });
  }
});

export default router;
