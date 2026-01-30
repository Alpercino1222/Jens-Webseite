import PDFDocument from "pdfkit";
import { getDb } from "./db";
import { eq } from "drizzle-orm";
import { invoices, requests } from "../drizzle/schema";

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export async function generateInvoicePDF(invoiceId: number): Promise<Buffer> {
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

  // Lade Request für Kundendaten
  const request = invoice.requestId ? await db.select().from(requests).where(eq(requests.id, invoice.requestId)).limit(1).then((rows: any[]) => rows[0]) : null;

  // Erstelle PDF Document mit größerem Margin
  const doc = new PDFDocument({
    size: "A4",
    margin: 40,
  });

  // Buffer für PDF
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: any) => chunks.push(chunk));

  // ===== HEADER BEREICH =====
  // Firmenname und Info (links)
  doc.fontSize(20).font("Helvetica-Bold").text("J.Company", 40, 40);
  doc.fontSize(9).font("Helvetica").text("Garten und Gebäudeservice", 40, 65);
  doc.fontSize(8).text("Sulzbach und Umgebung", 40, 75);
  doc.fontSize(8).text("Tel: +49 15510 734263", 40, 85);

  // Rechnungstitel und Nummer (rechts)
  doc.fontSize(16).font("Helvetica-Bold").text("RECHNUNG", 400, 40);
  doc.fontSize(9).font("Helvetica");
  doc.text(`Rechnungsnummer: ${invoice.invoiceNumber}`, 400, 65);
  doc.text(`Rechnungsdatum: ${new Date(invoice.invoiceDate).toLocaleDateString("de-DE")}`, 400, 75);
  doc.text(`Fälligkeitsdatum: ${new Date(invoice.dueDate).toLocaleDateString("de-DE")}`, 400, 85);

  // ===== KUNDENDATEN BEREICH =====
  doc.fontSize(10).font("Helvetica-Bold").text("Rechnungsempfänger:", 40, 110);
  doc.fontSize(9).font("Helvetica");
  doc.text(invoice.customerName, 40, 128);
  if (invoice.customerPhone) {
    doc.text(`Tel: ${invoice.customerPhone}`, 40, 140);
  }
  doc.text(`${invoice.customerPostalCode} ${invoice.customerCity}`, 40, 152);
  if (invoice.customerEmail) {
    doc.text(invoice.customerEmail, 40, 164);
  }

  // ===== TABELLE MIT POSITIONEN =====
  const tableTop = 190;
  const col1 = 40;      // Beschreibung
  const col2 = 350;     // Menge
  const col3 = 420;     // Preis
  const col4 = 520;     // Gesamt

  // Tabellenkopf mit Hintergrund
  doc.rect(40, tableTop, 520, 20).fill("#f0f0f0");
  doc.fontSize(9).font("Helvetica-Bold").fillColor("#000000");
  doc.text("Beschreibung", col1 + 5, tableTop + 5);
  doc.text("Menge", col2 + 5, tableTop + 5);
  doc.text("Preis", col3 + 5, tableTop + 5);
  doc.text("Gesamt", col4 + 5, tableTop + 5);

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
      const descLines = doc.widthOfString(description) > 280 
        ? description.match(/.{1,40}/g) || [] 
        : [description];
      
      doc.text(description, col1 + 5, currentY, { width: 280, height: 30 });
      doc.text(quantity.toString(), col2 + 5, currentY);
      doc.text(`€ ${(unitPrice / 100).toFixed(2)}`, col3 + 5, currentY);
      doc.text(`€ ${(total / 100).toFixed(2)}`, col4 + 5, currentY);

      currentY += 30;
    }
  }

  // Trennlinie vor Summen
  doc.moveTo(40, currentY).lineTo(560, currentY).stroke();
  currentY += 10;

  // ===== SUMMEN BEREICH =====
  doc.fontSize(9).font("Helvetica");
  
  // Zwischensumme
  doc.text("Zwischensumme:", col3 + 5, currentY);
  doc.text(`€ ${(invoice.subtotal / 100).toFixed(2)}`, col4 + 5, currentY);
  
  currentY += 18;
  doc.text("Steuer (19%):", col3 + 5, currentY);
  doc.text(`€ ${(invoice.tax / 100).toFixed(2)}`, col4 + 5, currentY);

  currentY += 25;
  // Gesamtbetrag mit Hintergrund
  doc.rect(40, currentY - 5, 520, 25).fill("#e8f5e9");
  doc.fontSize(11).font("Helvetica-Bold").fillColor("#000000");
  doc.text("GESAMTBETRAG:", col3 + 5, currentY);
  doc.text(`€ ${(invoice.total / 100).toFixed(2)}`, col4 + 5, currentY);

  // ===== FOOTER =====
  doc.fontSize(8).font("Helvetica").text(
    "Vielen Dank für Ihr Vertrauen!",
    40,
    750,
    { align: "center" }
  );

  // Beende PDF
  doc.end();

  // Warte bis alle Daten geschrieben sind
  return new Promise((resolve, reject) => {
    doc.on("end", () => {
      resolve(Buffer.concat(chunks));
    });
    doc.on("error", reject);
  });
}
