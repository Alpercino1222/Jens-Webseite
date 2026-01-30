import { Router, Request, Response } from "express";
import { getDb } from "./db";
import { invoices } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { generateInvoicePDF } from "./invoicePdfGenerator";

const router = Router();

/**
 * GET /api/invoice/pdf?id=123
 * Generiert eine PDF und erzwingt Download (für direkten Link)
 */
router.get("/api/invoice/pdf", async (req: Request, res: Response) => {
  try {
    const { id } = req.query;
    const invoiceId = typeof id === 'string' ? parseInt(id, 10) : NaN;

    if (!invoiceId || isNaN(invoiceId)) {
      return res.status(400).json({ error: "invoiceId erforderlich" });
    }

    const pdfBuffer = await generateInvoicePDF(invoiceId as number);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="Rechnung_${invoiceId}.pdf"`);
    res.setHeader("Content-Length", pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    console.error("PDF Generation Fehler:", error);
    res.status(500).json({ error: "PDF konnte nicht generiert werden" });
  }
});

/**
 * POST /api/invoice/pdf
 * Generiert eine PDF aus einer Rechnung mit PDFKit und gibt sie als Download zurück
 */
router.post("/api/invoice/pdf", async (req: Request, res: Response) => {
  try {
    const { invoiceId } = req.body;

    // Validierung
    if (!invoiceId || typeof invoiceId !== "number") {
      return res.status(400).json({ error: "invoiceId erforderlich" });
    }

    // Generiere PDF
    const pdfBuffer = await generateInvoicePDF(invoiceId);

    // Setze Response Header
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="Rechnung_${invoiceId}.pdf"`);
    res.setHeader("Content-Length", pdfBuffer.length);

    // Sende PDF
    res.send(pdfBuffer);
  } catch (error) {
    console.error("PDF Generation Fehler:", error);
    res.status(500).json({ error: "PDF konnte nicht generiert werden" });
  }
});

export default router;
