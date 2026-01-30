// @ts-ignore
import PDFDocument from "pdfkit";
import { COMPANY_CONFIG } from "../shared/siteConfig";
import * as fs from "fs";
import * as path from "path";

interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate: Date;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerPostalCode: string;
  customerCity: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  paymentTerms?: string;
  status: "draft" | "sent" | "paid" | "cancelled";
}

/**
 * Generiert eine moderne PDF-Rechnung mit J-Company Branding
 */
export async function generateInvoicePDFModern(invoice: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 40,
        bufferPages: true,
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => {
        try {
          resolve(Buffer.concat(chunks));
        } catch (e) {
          reject(e);
        }
      });
      doc.on("error", (err: any) => {
        console.error("PDFKit Error:", err);
        reject(err);
      });

      // ============ HEADER MIT LOGO ============
      const logoPath = path.join(process.cwd(), "client", "public", "logo.png");
      try {
        if (fs.existsSync(logoPath)) {
          doc.image(logoPath, 40, 40, { width: 60, height: 60 });
        } else {
          console.warn("Logo nicht gefunden:", logoPath);
        }
      } catch (e) {
        console.warn("Fehler beim Laden des Logos:", e);
      }

      // Firmenname und Tagline
      doc
        .fontSize(20)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text(COMPANY_CONFIG.fullName, 110, 45);

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#666666")
        .text("Zuverlässig. Professionell. Kundennah.", 110, 68);

      // Trennlinie
      doc
        .strokeColor("#4CAF50")
        .lineWidth(2)
        .moveTo(40, 110)
        .lineTo(555, 110)
        .stroke();

      // ============ RECHNUNGS-INFORMATIONEN ============
      let yPosition = 130;

      // Linke Spalte: Rechnungsnummer und Datum
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text("Rechnungsnummer:", 40, yPosition);
      doc
        .fontSize(11)
        .font("Helvetica")
        .text(invoice.invoiceNumber, 40, yPosition + 18);

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Rechnungsdatum:", 40, yPosition + 40);
      doc
        .fontSize(11)
        .font("Helvetica")
        .text(invoice.invoiceDate.toLocaleDateString("de-DE"), 40, yPosition + 58);

      // Rechte Spalte: Fälligkeitsdatum und Status
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Fälligkeitsdatum:", 350, yPosition);
      doc
        .fontSize(11)
        .font("Helvetica")
        .text(invoice.dueDate.toLocaleDateString("de-DE"), 350, yPosition + 18);

      const statusLabel = {
        draft: "ENTWURF",
        sent: "VERSENDET",
        paid: "BEZAHLT",
        cancelled: "STORNIERT",
      }[invoice.status];

      const statusColor =
        {
          draft: "#999999",
          sent: "#2196F3",
          paid: "#4CAF50",
          cancelled: "#F44336",
        }[invoice.status] || "#000000";

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .fillColor(statusColor)
        .text("Status:", 350, yPosition + 40);
      doc
        .fontSize(11)
        .font("Helvetica")
        .text(statusLabel, 350, yPosition + 58);

      yPosition += 90;

      // ============ KUNDENDATEN ============
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text("Rechnungsempfänger:", 40, yPosition);

      yPosition += 20;
      doc
        .fontSize(11)
        .font("Helvetica")
        .text(invoice.customerName, 40, yPosition);
      doc.text(invoice.customerPostalCode + " " + invoice.customerCity, 40, yPosition + 18);
      if (invoice.customerEmail) {
        doc.text(invoice.customerEmail, 40, yPosition + 36);
      }
      if (invoice.customerPhone) {
        doc.text(invoice.customerPhone, 40, yPosition + 54);
      }

      yPosition += 90;

      // ============ POSITIONEN-TABELLE ============
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text("Leistungen:", 40, yPosition);

      yPosition += 25;

      // Tabellen-Header
      const tableTop = yPosition;
      const col1 = 40;
      const col2 = 350;
      const col3 = 450;
      const col4 = 520;

      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor("#FFFFFF")
        .rect(col1, tableTop, 515, 20)
        .fill("#4CAF50");

      doc
        .fillColor("#FFFFFF")
        .text("Beschreibung", col1 + 5, tableTop + 5)
        .text("Menge", col2 + 5, tableTop + 5)
        .text("Preis", col3 + 5, tableTop + 5)
        .text("Gesamt", col4 + 5, tableTop + 5);

      yPosition = tableTop + 25;

      // Positionen
      invoice.lineItems.forEach((item, index) => {
        const isEven = index % 2 === 0;
        const bgColor = isEven ? "#F5F5F5" : "#FFFFFF";

        doc
          .fontSize(10)
          .font("Helvetica")
          .fillColor("#000000")
          .rect(col1, yPosition, 515, 20)
          .fill(bgColor);

        doc
          .fillColor("#000000")
          .text(item.description, col1 + 5, yPosition + 5)
          .text(item.quantity.toString(), col2 + 5, yPosition + 5)
          .text((item.unitPrice / 100).toFixed(2) + " €", col3 + 5, yPosition + 5)
          .text((item.total / 100).toFixed(2) + " €", col4 + 5, yPosition + 5);

        yPosition += 20;
      });

      yPosition += 15;

      // ============ SUMMEN ============
      doc
        .fontSize(11)
        .font("Helvetica")
        .fillColor("#000000")
        .text("Zwischensumme:", col3, yPosition)
        .text((invoice.subtotal / 100).toFixed(2) + " €", col4, yPosition);

      yPosition += 20;
      doc
        .text("MwSt. (19%):", col3, yPosition)
        .text((invoice.tax / 100).toFixed(2) + " €", col4, yPosition);

      yPosition += 25;
      doc
        .fontSize(13)
        .font("Helvetica-Bold")
        .fillColor("#4CAF50")
        .text("GESAMTBETRAG:", col3, yPosition)
        .text((invoice.total / 100).toFixed(2) + " €", col4, yPosition);

      // ============ FOOTER ============
      const pageHeight = doc.page.height;
      const footerY = pageHeight - 100;

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#666666")
        .text("Zahlungsbedingungen:", 40, footerY);

      if (invoice.paymentTerms) {
        doc
          .fontSize(9)
          .font("Helvetica")
          .text(invoice.paymentTerms, 40, footerY + 18);
      } else {
        doc
          .fontSize(9)
          .font("Helvetica")
          .text("Zahlbar innerhalb von 14 Tagen nach Rechnungsdatum", 40, footerY + 18);
      }

      if (invoice.notes) {
        doc
          .fontSize(10)
          .font("Helvetica-Bold")
          .fillColor("#000000")
          .text("Notizen:", 40, footerY + 40);

        doc
          .fontSize(9)
          .font("Helvetica")
          .fillColor("#666666")
          .text(invoice.notes, 40, footerY + 58);
      }

      // Kontaktdaten im Footer
      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#999999")
        .text(
          `${COMPANY_CONFIG.fullName} | ${COMPANY_CONFIG.location.street}, ${COMPANY_CONFIG.location.postalCode} ${COMPANY_CONFIG.location.city} | ${COMPANY_CONFIG.contact.phone}`,
          40,
          pageHeight - 20,
          { align: "center" }
        );

      doc.end();
    } catch (error) {
      console.error("PDF Generation Error:", error);
      reject(error);
    }
  });
}

/**
 * Generiert HTML für Word-Export
 */
export function generateInvoiceWordHTML(invoice: InvoiceData): string {
  const lineItemsHTML = invoice.lineItems
    .map(
      (item) => `
    <tr>
      <td>${item.description}</td>
      <td align="right">${item.quantity}</td>
      <td align="right">${(item.unitPrice / 100).toFixed(2)} €</td>
      <td align="right">${(item.total / 100).toFixed(2)} €</td>
    </tr>
  `
    )
    .join("");

  return `
    <h2>${COMPANY_CONFIG.fullName}</h2>
    <p>${COMPANY_CONFIG.location.street}, ${COMPANY_CONFIG.location.postalCode} ${COMPANY_CONFIG.location.city} | ${COMPANY_CONFIG.contact.phone}</p>
    
    <h3>Rechnung ${invoice.invoiceNumber}</h3>
    
    <p>
      <strong>Rechnungsdatum:</strong> ${invoice.invoiceDate.toLocaleDateString("de-DE")}<br>
      <strong>Fälligkeitsdatum:</strong> ${invoice.dueDate.toLocaleDateString("de-DE")}<br>
      <strong>Status:</strong> ${invoice.status}
    </p>
    
    <h4>Rechnungsempfänger:</h4>
    <p>
      ${invoice.customerName}<br>
      ${invoice.customerPostalCode} ${invoice.customerCity}<br>
      ${invoice.customerEmail || ""}<br>
      ${invoice.customerPhone || ""}
    </p>
    
    <h4>Leistungen:</h4>
    <table border="1" cellpadding="5" cellspacing="0" style="width: 100%;">
      <tr style="background-color: #4CAF50; color: white;">
        <th>Beschreibung</th>
        <th align="right">Menge</th>
        <th align="right">Preis</th>
        <th align="right">Gesamt</th>
      </tr>
      ${lineItemsHTML}
    </table>
    
    <p style="margin-top: 20px;">
      <strong>Zwischensumme:</strong> ${(invoice.subtotal / 100).toFixed(2)} €<br>
      <strong>MwSt. (19%):</strong> ${(invoice.tax / 100).toFixed(2)} €<br>
      <strong style="font-size: 16px; color: #4CAF50;">GESAMTBETRAG: ${(invoice.total / 100).toFixed(2)} €</strong>
    </p>
    
    ${invoice.notes ? `<h4>Notizen:</h4><p>${invoice.notes}</p>` : ""}
    
    <p style="margin-top: 30px; font-size: 10px; color: #999;">
      Zahlbar innerhalb von 14 Tagen nach Rechnungsdatum
    </p>
  `;
}
