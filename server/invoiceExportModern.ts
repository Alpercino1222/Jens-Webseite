// @ts-ignore
import PDFDocument from "pdfkit";
import { COMPANY_CONFIG } from "../shared/siteConfig";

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
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // ============ HEADER MIT LOGO ============
      const logoPath = `${process.cwd()}/client/public/logo.png`;
      try {
        doc.image(logoPath, 40, 40, { width: 60, height: 60 });
      } catch (e) {
        // Logo nicht gefunden, skip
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
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text("Rechnungsnummer:", 40, yPosition);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(invoice.invoiceNumber, 150, yPosition);

      yPosition += 20;
      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .text("Rechnungsdatum:", 40, yPosition);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(invoice.invoiceDate.toLocaleDateString("de-DE"), 150, yPosition);

      yPosition += 20;
      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .text("Fälligkeitsdatum:", 40, yPosition);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(invoice.dueDate.toLocaleDateString("de-DE"), 150, yPosition);

      // Rechte Spalte: Firmendaten
      yPosition = 130;
      doc
        .fontSize(9)
        .font("Helvetica-Bold")
        .fillColor("#4CAF50")
        .text("VON:", 350, yPosition);

      yPosition += 15;
      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text(COMPANY_CONFIG.fullName, 350, yPosition);

      yPosition += 15;
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#666666")
        .text(`${COMPANY_CONFIG.owner.name} (${COMPANY_CONFIG.owner.title})`, 350, yPosition);

      yPosition += 12;
      doc.text(
        `${COMPANY_CONFIG.location.street}, ${COMPANY_CONFIG.location.postalCode} ${COMPANY_CONFIG.location.city}`,
        350,
        yPosition
      );

      yPosition += 12;
      doc.text(COMPANY_CONFIG.contact.phone, 350, yPosition);

      yPosition += 12;
      doc.text(COMPANY_CONFIG.contact.email, 350, yPosition);

      // ============ KUNDENDATEN ============
      yPosition = 260;
      doc
        .fontSize(9)
        .font("Helvetica-Bold")
        .fillColor("#4CAF50")
        .text("RECHNUNGSEMPFÄNGER:", 40, yPosition);

      yPosition += 15;
      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text(invoice.customerName, 40, yPosition);

      yPosition += 12;
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#666666")
        .text(invoice.customerPostalCode + " " + invoice.customerCity, 40, yPosition);

      yPosition += 12;
      doc.text(invoice.customerEmail, 40, yPosition);

      if (invoice.customerPhone) {
        yPosition += 12;
        doc.text(invoice.customerPhone, 40, yPosition);
      }

      // ============ POSITIONEN-TABELLE ============
      yPosition = 330;

      // Tabellen-Header
      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor("#FFFFFF")
        .rect(40, yPosition, 515, 25)
        .fill("#4CAF50");

      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor("#FFFFFF")
        .text("Beschreibung", 50, yPosition + 6, { width: 280 });

      doc.text("Menge", 340, yPosition + 6, { width: 50, align: "center" });
      doc.text("Einzelpreis", 400, yPosition + 6, { width: 60, align: "right" });
      doc.text("Gesamt", 470, yPosition + 6, { width: 75, align: "right" });

      yPosition += 30;

      // Positionen
      invoice.lineItems.forEach((item, index) => {
        const isEven = index % 2 === 0;
        const bgColor = isEven ? "#F9F9F9" : "#FFFFFF";

        doc
          .fillColor(bgColor)
          .rect(40, yPosition, 515, 25)
          .fill();

        doc
          .fontSize(9)
          .font("Helvetica")
          .fillColor("#000000")
          .text(item.description, 50, yPosition + 6, { width: 280 });

        doc.text(item.quantity.toString(), 340, yPosition + 6, {
          width: 50,
          align: "center",
        });

        doc.text(`€ ${item.unitPrice.toFixed(2)}`, 400, yPosition + 6, {
          width: 60,
          align: "right",
        });

        doc.text(`€ ${item.total.toFixed(2)}`, 470, yPosition + 6, {
          width: 75,
          align: "right",
        });

        yPosition += 25;
      });

      // Trennlinie
      doc
        .strokeColor("#CCCCCC")
        .lineWidth(1)
        .moveTo(40, yPosition)
        .lineTo(555, yPosition)
        .stroke();

      yPosition += 15;

      // Summen
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#666666")
        .text("Zwischensumme:", 350, yPosition, { width: 120, align: "right" });

      doc.text(`€ ${invoice.subtotal.toFixed(2)}`, 470, yPosition, {
        width: 75,
        align: "right",
      });

      yPosition += 15;

      if (invoice.tax > 0) {
        doc.text("MwSt.:", 350, yPosition, { width: 120, align: "right" });
        doc.text(`€ ${invoice.tax.toFixed(2)}`, 470, yPosition, {
          width: 75,
          align: "right",
        });
        yPosition += 15;
      }

      // Gesamtsumme (hervorgehoben)
      doc
        .fillColor("#4CAF50")
        .rect(350, yPosition - 5, 200, 25)
        .fill();

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .fillColor("#FFFFFF")
        .text("GESAMTBETRAG:", 350, yPosition + 3, { width: 120, align: "right" });

      doc.text(`€ ${invoice.total.toFixed(2)}`, 470, yPosition + 3, {
        width: 75,
        align: "right",
      });

      // ============ NOTIZEN UND ZAHLUNGSBEDINGUNGEN ============
      yPosition += 50;

      if (invoice.notes) {
        doc
          .fontSize(9)
          .font("Helvetica-Bold")
          .fillColor("#000000")
          .text("Notizen:", 40, yPosition);

        yPosition += 12;
        doc
          .fontSize(9)
          .font("Helvetica")
          .fillColor("#666666")
          .text(invoice.notes, 40, yPosition, { width: 515 });

        yPosition += 30;
      }

      // Zahlungsbedingungen
      doc
        .fontSize(9)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text("Zahlungsbedingungen:", 40, yPosition);

      yPosition += 12;
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#666666")
        .text(
          invoice.paymentTerms ||
            `Zahlbar innerhalb von 14 Tagen nach Rechnungsdatum. ${COMPANY_CONFIG.legal.vatExemptText}`,
          40,
          yPosition,
          { width: 515 }
        );

      // ============ FOOTER ============
      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#999999")
        .text(
          `${COMPANY_CONFIG.contact.phone} | ${COMPANY_CONFIG.contact.email}`,
          40,
          750,
          { align: "center" }
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generiert eine moderne Word-Rechnung als HTML (wird zu .docx konvertiert)
 */
export function generateInvoiceWordHTML(invoice: InvoiceData): string {
  const lineItemsHTML = invoice.lineItems
    .map(
      (item, index) => `
    <tr style="background-color: ${index % 2 === 0 ? "#F9F9F9" : "#FFFFFF"};">
      <td style="padding: 12px; border: 1px solid #EEEEEE;">${item.description}</td>
      <td style="padding: 12px; border: 1px solid #EEEEEE; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border: 1px solid #EEEEEE; text-align: right;">€ ${item.unitPrice.toFixed(2)}</td>
      <td style="padding: 12px; border: 1px solid #EEEEEE; text-align: right;">€ ${item.total.toFixed(2)}</td>
    </tr>
  `
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
    .header { display: flex; align-items: center; margin-bottom: 30px; border-bottom: 3px solid #4CAF50; padding-bottom: 20px; }
    .header-text { margin-left: 20px; }
    .company-name { font-size: 24px; font-weight: bold; color: #000; }
    .company-tagline { font-size: 12px; color: #666; }
    .info-section { display: flex; justify-content: space-between; margin-bottom: 30px; }
    .info-column { flex: 1; }
    .info-label { font-weight: bold; font-size: 11px; color: #4CAF50; margin-bottom: 10px; }
    .info-text { font-size: 10px; color: #333; margin-bottom: 5px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th { background-color: #4CAF50; color: white; padding: 12px; text-align: left; font-size: 11px; font-weight: bold; }
    td { padding: 12px; border: 1px solid #EEEEEE; font-size: 10px; }
    .summary { width: 300px; margin-left: auto; }
    .summary-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 10px; }
    .summary-total { background-color: #4CAF50; color: white; padding: 12px; font-weight: bold; font-size: 12px; display: flex; justify-content: space-between; margin-top: 10px; }
    .footer { font-size: 9px; color: #999; text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #DDD; }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-text">
      <div class="company-name">${COMPANY_CONFIG.fullName}</div>
      <div class="company-tagline">Zuverlässig. Professionell. Kundennah.</div>
    </div>
  </div>

  <div class="info-section">
    <div class="info-column">
      <div class="info-label">Rechnungsnummer</div>
      <div class="info-text">${invoice.invoiceNumber}</div>
      <div class="info-label" style="margin-top: 15px;">Rechnungsdatum</div>
      <div class="info-text">${invoice.invoiceDate.toLocaleDateString("de-DE")}</div>
      <div class="info-label" style="margin-top: 15px;">Fälligkeitsdatum</div>
      <div class="info-text">${invoice.dueDate.toLocaleDateString("de-DE")}</div>
    </div>

    <div class="info-column">
      <div class="info-label">VON</div>
      <div class="info-text" style="font-weight: bold;">${COMPANY_CONFIG.fullName}</div>
      <div class="info-text">${COMPANY_CONFIG.owner.name} (${COMPANY_CONFIG.owner.title})</div>
      <div class="info-text">${COMPANY_CONFIG.location.street}, ${COMPANY_CONFIG.location.postalCode} ${COMPANY_CONFIG.location.city}</div>
      <div class="info-text">${COMPANY_CONFIG.contact.phone}</div>
      <div class="info-text">${COMPANY_CONFIG.contact.email}</div>
    </div>
  </div>

  <div class="info-section">
    <div class="info-column">
      <div class="info-label">RECHNUNGSEMPFÄNGER</div>
      <div class="info-text" style="font-weight: bold;">${invoice.customerName}</div>
      <div class="info-text">${invoice.customerPostalCode} ${invoice.customerCity}</div>
      <div class="info-text">${invoice.customerEmail}</div>
      ${invoice.customerPhone ? `<div class="info-text">${invoice.customerPhone}</div>` : ""}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Beschreibung</th>
        <th style="text-align: center;">Menge</th>
        <th style="text-align: right;">Einzelpreis</th>
        <th style="text-align: right;">Gesamt</th>
      </tr>
    </thead>
    <tbody>
      ${lineItemsHTML}
    </tbody>
  </table>

  <div class="summary">
    <div class="summary-row">
      <span>Zwischensumme:</span>
      <span>€ ${invoice.subtotal.toFixed(2)}</span>
    </div>
    ${invoice.tax > 0 ? `<div class="summary-row"><span>MwSt.:</span><span>€ ${invoice.tax.toFixed(2)}</span></div>` : ""}
    <div class="summary-total">
      <span>GESAMTBETRAG:</span>
      <span>€ ${invoice.total.toFixed(2)}</span>
    </div>
  </div>

  ${invoice.notes ? `<div style="margin-top: 20px; font-size: 10px;"><strong>Notizen:</strong><br>${invoice.notes}</div>` : ""}

  <div style="margin-top: 20px; font-size: 10px;">
    <strong>Zahlungsbedingungen:</strong><br>
    ${invoice.paymentTerms || `Zahlbar innerhalb von 14 Tagen nach Rechnungsdatum. ${COMPANY_CONFIG.legal.vatExemptText}`}
  </div>

  <div class="footer">
    ${COMPANY_CONFIG.contact.phone} | ${COMPANY_CONFIG.contact.email}
  </div>
</body>
</html>
  `;

  return html;
}
