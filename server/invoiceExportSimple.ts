import { COMPANY_CONFIG } from "../shared/siteConfig";

export interface InvoiceLineItem {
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
 * Generiert HTML für PDF-Rechnung
 */
export function generateInvoiceHTML(invoice: InvoiceData): string {
  const lineItemsHTML = invoice.lineItems
    .map(
      (item, index) => `
    <tr style="background-color: ${index % 2 === 0 ? "#f5f5f5" : "#ffffff"};">
      <td style="padding: 10px; border: 1px solid #ddd;">${item.description}</td>
      <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${item.quantity}</td>
      <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${(item.unitPrice / 100).toFixed(2)} €</td>
      <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${(item.total / 100).toFixed(2)} €</td>
    </tr>
  `
    )
    .join("");

  const statusLabel = {
    draft: "ENTWURF",
    sent: "VERSENDET",
    paid: "BEZAHLT",
    cancelled: "STORNIERT",
  }[invoice.status];

  const statusColor = {
    draft: "#999999",
    sent: "#2196F3",
    paid: "#4CAF50",
    cancelled: "#F44336",
  }[invoice.status];

  return `
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rechnung ${invoice.invoiceNumber}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: Arial, sans-serif;
      color: #333;
      line-height: 1.6;
      background: #fff;
    }
    
    .container {
      max-width: 210mm;
      height: 297mm;
      margin: 0 auto;
      padding: 40px;
      background: white;
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
    }
    
    .header {
      border-bottom: 3px solid #4CAF50;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    
    .company-name {
      font-size: 24px;
      font-weight: bold;
      color: #000;
      margin-bottom: 5px;
    }
    
    .company-tagline {
      font-size: 12px;
      color: #666;
    }
    
    .invoice-info {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 20px;
      margin-bottom: 30px;
      font-size: 12px;
    }
    
    .info-block {
      display: flex;
      flex-direction: column;
    }
    
    .info-label {
      font-weight: bold;
      margin-bottom: 5px;
      color: #000;
    }
    
    .info-value {
      color: #666;
    }
    
    .status-badge {
      display: inline-block;
      background-color: ${statusColor};
      color: white;
      padding: 5px 10px;
      border-radius: 3px;
      font-weight: bold;
      font-size: 11px;
    }
    
    .customer-section {
      margin-bottom: 30px;
    }
    
    .section-title {
      font-weight: bold;
      font-size: 13px;
      margin-bottom: 10px;
      color: #000;
    }
    
    .customer-info {
      font-size: 12px;
      color: #666;
      line-height: 1.8;
    }
    
    .line-items {
      margin-bottom: 30px;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-bottom: 20px;
    }
    
    th {
      background-color: #4CAF50;
      color: white;
      padding: 12px;
      text-align: left;
      font-weight: bold;
    }
    
    td {
      padding: 10px;
      border: 1px solid #ddd;
    }
    
    .text-right {
      text-align: right;
    }
    
    .totals {
      display: flex;
      justify-content: flex-end;
      gap: 30px;
      margin-bottom: 30px;
      font-size: 12px;
    }
    
    .total-row {
      display: flex;
      justify-content: space-between;
      width: 200px;
      margin-bottom: 10px;
    }
    
    .total-label {
      font-weight: normal;
    }
    
    .total-value {
      text-align: right;
      width: 80px;
    }
    
    .grand-total {
      display: flex;
      justify-content: space-between;
      width: 200px;
      font-size: 14px;
      font-weight: bold;
      color: #4CAF50;
      border-top: 2px solid #4CAF50;
      padding-top: 10px;
    }
    
    .notes {
      margin-bottom: 20px;
      font-size: 11px;
      color: #666;
    }
    
    .footer {
      border-top: 1px solid #ddd;
      padding-top: 15px;
      font-size: 9px;
      color: #999;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <div class="company-name">${COMPANY_CONFIG.fullName}</div>
      <div class="company-tagline">Zuverlässig. Professionell. Kundennah.</div>
    </div>
    
    <!-- Invoice Info -->
    <div class="invoice-info">
      <div class="info-block">
        <div class="info-label">Rechnungsnummer</div>
        <div class="info-value">${invoice.invoiceNumber}</div>
      </div>
      <div class="info-block">
        <div class="info-label">Rechnungsdatum</div>
        <div class="info-value">${invoice.invoiceDate.toLocaleDateString("de-DE")}</div>
      </div>
      <div class="info-block">
        <div class="info-label">Fälligkeitsdatum</div>
        <div class="info-value">${invoice.dueDate.toLocaleDateString("de-DE")}</div>
      </div>
    </div>
    
    <div class="invoice-info">
      <div class="info-block">
        <div class="info-label">Status</div>
        <div class="info-value"><span class="status-badge">${statusLabel}</span></div>
      </div>
    </div>
    
    <!-- Customer Section -->
    <div class="customer-section">
      <div class="section-title">Rechnungsempfänger</div>
      <div class="customer-info">
        ${invoice.customerName}<br>
        ${invoice.customerPostalCode} ${invoice.customerCity}<br>
        ${invoice.customerEmail}<br>
        ${invoice.customerPhone || ""}
      </div>
    </div>
    
    <!-- Line Items -->
    <div class="line-items">
      <div class="section-title">Leistungen</div>
      <table>
        <thead>
          <tr>
            <th>Beschreibung</th>
            <th style="text-align: right;">Menge</th>
            <th style="text-align: right;">Preis</th>
            <th style="text-align: right;">Gesamt</th>
          </tr>
        </thead>
        <tbody>
          ${lineItemsHTML}
        </tbody>
      </table>
    </div>
    
    <!-- Totals -->
    <div class="totals">
      <div>
        <div class="total-row">
          <div class="total-label">Zwischensumme:</div>
          <div class="total-value">${(invoice.subtotal / 100).toFixed(2)} €</div>
        </div>
        <div class="total-row">
          <div class="total-label">MwSt. (19%):</div>
          <div class="total-value">${(invoice.tax / 100).toFixed(2)} €</div>
        </div>
        <div class="grand-total">
          <div>GESAMTBETRAG:</div>
          <div>${(invoice.total / 100).toFixed(2)} €</div>
        </div>
      </div>
    </div>
    
    <!-- Notes -->
    ${
      invoice.notes
        ? `
    <div class="notes">
      <strong>Notizen:</strong><br>
      ${invoice.notes}
    </div>
    `
        : ""
    }
    
    <!-- Footer -->
    <div class="footer">
      <p>${COMPANY_CONFIG.fullName} | ${COMPANY_CONFIG.location.street}, ${COMPANY_CONFIG.location.postalCode} ${COMPANY_CONFIG.location.city} | ${COMPANY_CONFIG.contact.phone}</p>
      <p>Zahlbar innerhalb von 14 Tagen nach Rechnungsdatum</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Konvertiert HTML zu PDF Buffer
 */
export async function htmlToPdf(html: string): Promise<Buffer> {
  try {
    const weasyprint = require("weasyprint");
    const buffer = await weasyprint(html);
    return buffer;
  } catch (e) {
    console.warn("WeasyPrint nicht verfügbar, nutze Fallback");
    // Fallback: Rückgabe als HTML-Datei
    return Buffer.from(html, "utf-8");
  }
}
