import PDFDocument from "pdfkit";
import { getDb } from "./db";
import { eq, sql } from "drizzle-orm";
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

  // Erstelle PDF Document
  const doc = new PDFDocument({
    size: "A4",
    margin: 50,
  });

  // Buffer für PDF
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: any) => chunks.push(chunk));

  // Header mit Firmenname
  doc.fontSize(24).font("Helvetica-Bold").text("J.Company", 50, 50);
  doc.fontSize(10).font("Helvetica").text("Garten und Gebäudeservice", 50, 80);
  doc.fontSize(9).text("Sulzbach und Umgebung", 50, 95);
  doc.fontSize(9).text("+49 15510 734263", 50, 110);

  // Rechnungsnummer und Datum
  doc.fontSize(14).font("Helvetica-Bold").text("Rechnung", 400, 50);
  doc.fontSize(10).font("Helvetica");
  doc.text(`Rechnungsnummer: ${invoice.invoiceNumber}`, 400, 80);
  doc.text(`Datum: ${new Date(invoice.invoiceDate).toLocaleDateString("de-DE")}`, 400, 95);
  doc.text(`Fällig: ${new Date(invoice.dueDate).toLocaleDateString("de-DE")}`, 400, 110);

  // Kundendaten
  doc.fontSize(12).font("Helvetica-Bold").text("Rechnungsempfänger:", 50, 160);
  doc.fontSize(10).font("Helvetica");
  doc.text(invoice.customerName, 50, 180);
  if (invoice.customerPhone) doc.text(invoice.customerPhone, 50, 195);
  doc.text(`${invoice.customerPostalCode} ${invoice.customerCity}`, 50, 210);
  if (invoice.customerEmail) doc.text(invoice.customerEmail, 50, 225);

  // Tabelle mit Positionen
  const tableTop = 280;
  const col1 = 50;
  const col2 = 300;
  const col3 = 450;
  const col4 = 520;

  // Tabellenkopf
  doc.fontSize(10).font("Helvetica-Bold");
  doc.text("Beschreibung", col1, tableTop);
  doc.text("Menge", col2, tableTop);
  doc.text("Preis", col3, tableTop);
  doc.text("Gesamt", col4, tableTop);

  // Trennlinie
  doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

  // Positionen
  doc.fontSize(10).font("Helvetica");
  let currentY = tableTop + 25;
  let subtotal = 0;

  if (items && items.length > 0) {
    for (const item of items) {
      const description = item.description || "Position";
      const quantity = item.quantity || 1;
      const unitPrice = item.unitPrice || 0;
      const total = quantity * unitPrice;
      subtotal += total;

      doc.text(description, col1, currentY, { width: 200, height: 40 });
      doc.text(quantity.toString(), col2, currentY);
      doc.text(`€ ${(unitPrice / 100).toFixed(2)}`, col3, currentY);
      doc.text(`€ ${(total / 100).toFixed(2)}`, col4, currentY);

      currentY += 40;
    }
  }

  // Trennlinie vor Summen
  doc.moveTo(50, currentY).lineTo(550, currentY).stroke();
  currentY += 15;

  // Summen
  doc.fontSize(10).font("Helvetica");
  doc.text("Zwischensumme:", col3, currentY);
  doc.text(`€ ${(invoice.subtotal / 100).toFixed(2)}`, col4, currentY);

  currentY += 20;
  doc.text("Steuer (19%):", col3, currentY);
  doc.text(`€ ${(invoice.tax / 100).toFixed(2)}`, col4, currentY);

  currentY += 20;
  doc.fontSize(12).font("Helvetica-Bold");
  doc.text("Gesamtbetrag:", col3, currentY);
  doc.text(`€ ${(invoice.total / 100).toFixed(2)}`, col4, currentY);

  // Footer
  doc.fontSize(8).font("Helvetica").text(
    "Vielen Dank für Ihr Vertrauen!",
    50,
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
