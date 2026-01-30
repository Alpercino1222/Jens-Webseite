import PDFDocument from "pdfkit";
import { getDb } from "./db";
import { eq } from "drizzle-orm";
import { invoices, requests } from "../drizzle/schema";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

// Finde Logo-Pfad - prüfe mehrere mögliche Orte
function findLogoPath(): string | null {
  const possiblePaths = [
    path.join(__dirname, "assets", "logo.jpeg"),
    path.join(__dirname, "..", "server", "assets", "logo.jpeg"),
    path.join(process.cwd(), "server", "assets", "logo.jpeg"),
    "/home/ubuntu/j-company-angebot/server/assets/logo.jpeg",
  ];
  
  for (const logoPath of possiblePaths) {
    try {
      if (fs.existsSync(logoPath)) {
        console.log("Logo gefunden:", logoPath);
        return logoPath;
      }
    } catch (e) {
      // Ignoriere Fehler und versuche nächsten Pfad
    }
  }
  
  console.warn("Logo nicht gefunden in:", possiblePaths);
  return null;
}

export async function generateInvoicePDF(invoiceId: number): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      // Lade Rechnung
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const invoice = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1).then((rows: any[]) => rows[0]);

      if (!invoice) {
        throw new Error(`Rechnung mit ID ${invoiceId} nicht gefunden`);
      }

      // Parse LineItems aus JSON
      let items: LineItem[] = [];
      try {
        items = JSON.parse(invoice.lineItems || "[]");
      } catch (e) {
        console.warn("Could not parse lineItems:", e);
      }

      // Erstelle PDF Document
      const doc = new PDFDocument({
        size: "A4",
        margin: 40,
      });

      // Buffer für PDF
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: any) => chunks.push(chunk));

      // ===== HEADER BEREICH =====
      // Logo einfügen (oben links) - mit robustem Pfad-Finding
      const logoPath = findLogoPath();
      if (logoPath) {
        try {
          doc.image(logoPath, 40, 30, { width: 100, height: 100 });
        } catch (logoError) {
          console.error("Fehler beim Laden des Logos:", logoError);
        }
      }

      // Rechnungstitel und Nummer (rechts)
      doc.fontSize(16).font("Helvetica-Bold").text("RECHNUNG", 350, 40);
      doc.fontSize(9).font("Helvetica");
      doc.text(`Rechnungsnummer: ${invoice.invoiceNumber}`, 350, 65);
      doc.text(`Rechnungsdatum: ${new Date(invoice.invoiceDate).toLocaleDateString("de-DE")}`, 350, 75);
      doc.text(`Fälligkeitsdatum: ${new Date(invoice.dueDate).toLocaleDateString("de-DE")}`, 350, 85);

      // ===== KUNDENDATEN BEREICH =====
      doc.fontSize(10).font("Helvetica-Bold").text("Rechnungsempfänger:", 40, 150);
      doc.fontSize(9).font("Helvetica");
      doc.text(invoice.customerName || "N/A", 40, 168);
      if (invoice.customerPhone) {
        doc.text(`Tel: ${invoice.customerPhone}`, 40, 180);
      }
      doc.text(`${invoice.customerPostalCode || ""} ${invoice.customerCity || ""}`, 40, 192);
      if (invoice.customerEmail) {
        doc.text(invoice.customerEmail, 40, 204);
      }

      // ===== TABELLE MIT POSITIONEN =====
      const tableTop = 240;
      const col1 = 40;      // Beschreibung
      const col2 = 300;     // Menge (verschoben nach links)
      const col3 = 380;     // Preis
      const col4 = 480;     // Gesamt (mehr Platz)

      // Tabellenkopf mit Hintergrund
      doc.rect(40, tableTop, 520, 20).fill("#f0f0f0");
      doc.fontSize(9).font("Helvetica-Bold").fillColor("#000000");
      doc.text("Beschreibung", col1 + 5, tableTop + 5);
      doc.text("Menge", col2, tableTop + 5);
      doc.text("Preis", col3, tableTop + 5);
      doc.text("Gesamt", col4, tableTop + 5);

      // Trennlinie
      doc.moveTo(40, tableTop + 20).lineTo(560, tableTop + 20).stroke();

      // Positionen
      doc.fontSize(9).font("Helvetica");
      let currentY = tableTop + 28;
      let subtotal = 0;

      if (items && items.length > 0) {
        for (const item of items) {
          const description = item.description || "Position";
          const quantity = item.quantity || 1;
          const unitPrice = item.unitPrice || 0;
          const total = quantity * unitPrice;
          subtotal += total;

          // Text mit Umbruch für lange Beschreibungen
          doc.text(description, col1 + 5, currentY, { width: 240, height: 30 });
          doc.text(quantity.toString(), col2, currentY);
          doc.text(`€ ${(unitPrice / 100).toFixed(2)}`, col3, currentY);
          doc.text(`€ ${(total / 100).toFixed(2)}`, col4, currentY);

          currentY += 30;
        }
      }

      // Trennlinie vor Summen
      doc.moveTo(40, currentY).lineTo(560, currentY).stroke();
      currentY += 10;

      // ===== SUMMEN BEREICH =====
      // Prüfe ob Kleinunternehmer (tax = 0) oder normales Gewerbe (tax > 0)
      const isKleinunternehmer = invoice.tax === 0;
      
      doc.fontSize(9).font("Helvetica");
      
      // Zwischensumme
      doc.text("Zwischensumme:", col1 + 5, currentY);
      doc.text(`€ ${(invoice.subtotal / 100).toFixed(2)}`, col4, currentY);
      currentY += 15;
      
      if (!isKleinunternehmer) {
        // MwSt nur bei normalem Gewerbe
        doc.text("MwSt. (19%):", col1 + 5, currentY);
        doc.text(`€ ${(invoice.tax / 100).toFixed(2)}`, col4, currentY);
        currentY += 15;
      }
      
      // Gesamtbetrag mit Hintergrund
      doc.rect(40, currentY - 5, 520, 25).fill("#e8f5e9");
      doc.fontSize(11).font("Helvetica-Bold").fillColor("#000000");
      doc.text("GESAMTBETRAG:", col1 + 5, currentY);
      doc.text(`€ ${(invoice.total / 100).toFixed(2)}`, col4, currentY);
      
      currentY += 30;
      
      // Kleinunternehmer-Hinweis nur wenn keine MwSt
      if (isKleinunternehmer) {
        doc.fontSize(8).font("Helvetica-Oblique").fillColor("#666666");
        doc.text("Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerregelung).", col1 + 5, currentY);
        currentY += 10;
      }

      // ===== ZAHLUNGSBEDINGUNGEN & BANKDATEN =====
      currentY += 40;
      doc.fontSize(9).font("Helvetica-Bold").fillColor("#000000");
      doc.text("Zahlungsbedingungen:", 40, currentY);
      
      currentY += 15;
      doc.fontSize(8).font("Helvetica");
      doc.text("Zahlbar innerhalb von 14 Tagen ab Rechnungsdatum netto.", 40, currentY);
      
      currentY += 15;
      doc.fontSize(9).font("Helvetica-Bold");
      doc.text("Bankverbindung:", 40, currentY);
      
      currentY += 12;
      doc.fontSize(8).font("Helvetica");
      doc.text("Kontoinhaber: Jens Jezussek", 40, currentY);
      currentY += 10;
      doc.text("IBAN: DE89 5001 0517 0000 0000 00", 40, currentY);
      currentY += 10;
      doc.text("BIC: SOLADEST", 40, currentY);
      currentY += 10;
      doc.text("Bank: Sparkasse Offenbach", 40, currentY);

      // ===== FOOTER =====
      doc.fontSize(7).font("Helvetica").fillColor("#666666");
      doc.text(
        "J.Company | Garten- und Gebäudeservice | Tel: +49 15510 734263 | E-Mail: kontakt@j-company.de",
        40,
        750,
        { align: "center" }
      );
      doc.text(
        "Vielen Dank für Ihr Vertrauen!",
        40,
        760,
        { align: "center" }
      );

      // Beende PDF
      doc.end();

      // Warte bis alle Daten geschrieben sind
      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(chunks);
        console.log(`PDF erfolgreich generiert: ${pdfBuffer.length} bytes`);
        resolve(pdfBuffer);
      });

      doc.on("error", (err) => {
        console.error("PDF Document Error:", err);
        reject(err);
      });

    } catch (error) {
      console.error("PDF Generation Error:", error);
      reject(error);
    }
  });
}
