import { Router, Request, Response } from "express";
import { getDb } from "./db";
import { invoices } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { generateInvoicePDF } from "./invoicePdfGenerator";
import nodemailer from "nodemailer";

const router = Router();

// Konfiguriere SMTP Transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true", // true für 465, false für andere Ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * POST /api/invoice/send-email
 * Generiert PDF und versendet sie per E-Mail an den Kunden
 */
router.post("/api/invoice/send-email", async (req: Request, res: Response) => {
  try {
    const { invoiceId } = req.body;

    // Validierung
    if (!invoiceId || typeof invoiceId !== "number") {
      return res.status(400).json({ error: "invoiceId erforderlich" });
    }

    // Lade Rechnung
    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Datenbankverbindung fehlgeschlagen" });
    }

    const invoiceList = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1);

    if (!invoiceList || invoiceList.length === 0) {
      return res.status(404).json({ error: "Rechnung nicht gefunden" });
    }

    const invoice = invoiceList[0];

    // Validiere E-Mail-Adresse
    if (!invoice.customerEmail) {
      return res.status(400).json({ error: "Keine Kundenemail vorhanden" });
    }

    // Generiere PDF
    const pdfBuffer = await generateInvoicePDF(invoiceId);

    // Sende E-Mail
    const mailOptions = {
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: invoice.customerEmail,
      subject: `Rechnung ${invoice.invoiceNumber} von J.Company`,
      html: `
        <h2>Guten Tag ${invoice.customerName},</h2>
        <p>anbei erhalten Sie Ihre Rechnung ${invoice.invoiceNumber} vom ${new Date(invoice.invoiceDate).toLocaleDateString("de-DE")}.</p>
        <p><strong>Rechnungsbetrag:</strong> €${(invoice.total / 100).toFixed(2)}</p>
        <p><strong>Fälligkeitsdatum:</strong> ${new Date(invoice.dueDate).toLocaleDateString("de-DE")}</p>
        <br>
        <p>Zahlbar innerhalb von 14 Tagen netto.</p>
        <br>
        <p>Vielen Dank für Ihr Vertrauen!</p>
        <br>
        <p>Mit freundlichen Grüßen<br>
        <strong>J.Company</strong><br>
        Garten- und Gebäudeservice<br>
        Tel: +49 15510 734263
        </p>
      `,
      attachments: [
        {
          filename: `Rechnung_${invoice.invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    };

    // Versende E-Mail
    await transporter.sendMail(mailOptions);

    // Update Status auf "sent"
    await db
      .update(invoices)
      .set({ status: "sent" })
      .where(eq(invoices.id, invoiceId));

    res.json({
      success: true,
      message: "Rechnung erfolgreich versendet",
      email: invoice.customerEmail,
    });
  } catch (error) {
    console.error("Email Versand Fehler:", error);
    res.status(500).json({ error: "Rechnung konnte nicht versendet werden" });
  }
});

export default router;
