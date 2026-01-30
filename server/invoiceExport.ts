// @ts-ignore
import PDFDocument from "pdfkit";
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, TextRun, BorderStyle, AlignmentType } from "docx";
import { COMPANY_CONFIG } from "../shared/siteConfig";

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate: Date;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerPostalCode: string;
  customerCity: string;
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  paymentTerms?: string;
}

/**
 * Generiere PDF-Rechnung
 */
export const generateInvoicePDF = (invoice: InvoiceData): Buffer => {
  const doc = new PDFDocument({
    size: "A4",
    margin: 50,
  });

  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  // Header
  doc.fontSize(24).font("Helvetica-Bold").text(COMPANY_CONFIG.fullName, { align: "left" });
  doc.fontSize(10).font("Helvetica").text(COMPANY_CONFIG.contact.phone, { align: "left" });
  doc.moveDown(0.5);

  // Rechnung Titel
  doc.fontSize(16).font("Helvetica-Bold").text("RECHNUNG", { align: "center" });
  doc.moveDown(0.5);

  // Rechnungsnummer und Datum
  doc.fontSize(10).font("Helvetica");
  doc.text(`Rechnungsnummer: ${invoice.invoiceNumber}`);
  doc.text(`Rechnungsdatum: ${invoice.invoiceDate.toLocaleDateString("de-DE")}`);
  doc.text(`Fälligkeitsdatum: ${invoice.dueDate.toLocaleDateString("de-DE")}`);
  doc.moveDown(1);

  // Kundendaten
  doc.fontSize(10).font("Helvetica-Bold").text("Rechnungsadresse:");
  doc.font("Helvetica");
  doc.text(invoice.customerName);
  doc.text(`${invoice.customerPostalCode} ${invoice.customerCity}`);
  if (invoice.customerPhone) {
    doc.text(`Telefon: ${invoice.customerPhone}`);
  }
  doc.text(`E-Mail: ${invoice.customerEmail}`);
  doc.moveDown(1);

  // Tabelle mit Positionen
  const tableTop = doc.y;
  const col1 = 50;
  const col2 = 300;
  const col3 = 380;
  const col4 = 450;
  const col5 = 520;

  // Header
  doc.fontSize(10).font("Helvetica-Bold");
  doc.text("Pos.", col1, tableTop);
  doc.text("Beschreibung", col2, tableTop);
  doc.text("Menge", col3, tableTop);
  doc.text("Preis", col4, tableTop);
  doc.text("Gesamt", col5, tableTop);

  // Trennlinie
  doc.moveTo(col1, tableTop + 15).lineTo(550, tableTop + 15).stroke();

  // Positionen
  let y = tableTop + 25;
  doc.font("Helvetica").fontSize(10);

  invoice.lineItems.forEach((item, index) => {
    doc.text((index + 1).toString(), col1, y);
    doc.text(item.description, col2, y);
    doc.text(item.quantity.toString(), col3, y);
    doc.text(`€ ${(item.unitPrice / 100).toFixed(2)}`, col4, y);
    doc.text(`€ ${(item.total / 100).toFixed(2)}`, col5, y);
    y += 20;
  });

  // Trennlinie
  doc.moveTo(col1, y).lineTo(550, y).stroke();
  y += 10;

  // Summen
  doc.font("Helvetica").fontSize(10);
  doc.text("Zwischensumme:", col4, y);
  doc.text(`€ ${(invoice.subtotal / 100).toFixed(2)}`, col5, y);
  y += 15;

  doc.text("MwSt. (19%):", col4, y);
  doc.text(`€ ${(invoice.tax / 100).toFixed(2)}`, col5, y);
  y += 15;

  // Gesamtbetrag
  doc.font("Helvetica-Bold").fontSize(12);
  doc.text("Gesamtbetrag:", col4, y);
  doc.text(`€ ${(invoice.total / 100).toFixed(2)}`, col5, y);
  y += 25;

  // Zahlungsbedingungen
  if (invoice.paymentTerms) {
    doc.font("Helvetica-Bold").fontSize(10).text("Zahlungsbedingungen:");
    doc.font("Helvetica").fontSize(9).text(invoice.paymentTerms);
    y += 30;
  }

  // Notizen
  if (invoice.notes) {
    doc.font("Helvetica-Bold").fontSize(10).text("Notizen:");
    doc.font("Helvetica").fontSize(9).text(invoice.notes);
  }

  // Footer
  doc.fontSize(8).text("Vielen Dank für Ihr Vertrauen!", 50, doc.page.height - 50, {
    align: "center",
  });

  doc.end();

  return Buffer.concat(chunks);
};

/**
 * Generiere Word-Rechnung
 */
export const generateInvoiceWord = async (invoice: InvoiceData): Promise<Buffer> => {
  const rows: TableRow[] = [];

  // Header-Zeile
  rows.push(
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Pos.")],
          width: { size: 10, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.SINGLE },
            bottom: { style: BorderStyle.SINGLE },
          },
        }),
        new TableCell({
          children: [new Paragraph("Beschreibung")],
          width: { size: 40, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.SINGLE },
            bottom: { style: BorderStyle.SINGLE },
          },
        }),
        new TableCell({
          children: [new Paragraph("Menge")],
          width: { size: 15, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.SINGLE },
            bottom: { style: BorderStyle.SINGLE },
          },
        }),
        new TableCell({
          children: [new Paragraph("Preis")],
          width: { size: 17, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.SINGLE },
            bottom: { style: BorderStyle.SINGLE },
          },
        }),
        new TableCell({
          children: [new Paragraph("Gesamt")],
          width: { size: 18, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.SINGLE },
            bottom: { style: BorderStyle.SINGLE },
          },
        }),
      ],
    })
  );

  // Positionen
  invoice.lineItems.forEach((item, index) => {
    rows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph((index + 1).toString())],
          }),
          new TableCell({
            children: [new Paragraph(item.description)],
          }),
          new TableCell({
            children: [new Paragraph(item.quantity.toString())],
          }),
          new TableCell({
            children: [new Paragraph(`€ ${(item.unitPrice / 100).toFixed(2)}`)],
          }),
          new TableCell({
            children: [new Paragraph(`€ ${(item.total / 100).toFixed(2)}`)],
          }),
        ],
      })
    );
  });

  // Summen-Zeilen
  rows.push(
    new TableRow({
      children: [
        new TableCell({ children: [new Paragraph("")] }),
        new TableCell({ children: [new Paragraph("")] }),
        new TableCell({ children: [new Paragraph("")] }),
        new TableCell({
          children: [new Paragraph("Zwischensumme:")],
          borders: {
            top: { style: BorderStyle.SINGLE },
          },
        }),
        new TableCell({
          children: [new Paragraph(`€ ${(invoice.subtotal / 100).toFixed(2)}`)],
          borders: {
            top: { style: BorderStyle.SINGLE },
          },
        }),
      ],
    })
  );

  rows.push(
    new TableRow({
      children: [
        new TableCell({ children: [new Paragraph("")] }),
        new TableCell({ children: [new Paragraph("")] }),
        new TableCell({ children: [new Paragraph("")] }),
        new TableCell({
          children: [new Paragraph("MwSt. (19%):")],
        }),
        new TableCell({
          children: [new Paragraph(`€ ${(invoice.tax / 100).toFixed(2)}`)],
        }),
      ],
    })
  );

  rows.push(
    new TableRow({
      children: [
        new TableCell({ children: [new Paragraph("")] }),
        new TableCell({ children: [new Paragraph("")] }),
        new TableCell({ children: [new Paragraph("")] }),
        new TableCell({
          children: [new Paragraph("Gesamtbetrag:")],
          borders: {
            top: { style: BorderStyle.SINGLE },
            bottom: { style: BorderStyle.SINGLE },
          },
        }),
        new TableCell({
          children: [new Paragraph(`€ ${(invoice.total / 100).toFixed(2)}`)],
          borders: {
            top: { style: BorderStyle.SINGLE },
            bottom: { style: BorderStyle.SINGLE },
          },
        }),
      ],
    })
  );

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            text: COMPANY_CONFIG.fullName,
            style: "Heading1",
          }),
          new Paragraph({
            text: COMPANY_CONFIG.contact.phone,
          }),
          new Paragraph({
            text: "",
          }),
          new Paragraph({
            text: "RECHNUNG",
            alignment: AlignmentType.CENTER,
            style: "Heading1",
          }),
          new Paragraph({
            text: "",
          }),
          new Paragraph({
            text: `Rechnungsnummer: ${invoice.invoiceNumber}`,
          }),
          new Paragraph({
            text: `Rechnungsdatum: ${invoice.invoiceDate.toLocaleDateString("de-DE")}`,
          }),
          new Paragraph({
            text: `Fälligkeitsdatum: ${invoice.dueDate.toLocaleDateString("de-DE")}`,
          }),
          new Paragraph({
            text: "",
          }),
          new Paragraph({
            text: "Rechnungsadresse:",
            style: "Heading2",
          }),
          new Paragraph({
            text: invoice.customerName,
          }),
          new Paragraph({
            text: `${invoice.customerPostalCode} ${invoice.customerCity}`,
          }),
          ...(invoice.customerPhone
            ? [new Paragraph({ text: `Telefon: ${invoice.customerPhone}` })]
            : []),
          new Paragraph({
            text: `E-Mail: ${invoice.customerEmail}`,
          }),
          new Paragraph({
            text: "",
          }),
          new Table({
            rows,
            width: { size: 100, type: WidthType.PERCENTAGE },
          }),
          new Paragraph({
            text: "",
          }),
          ...(invoice.paymentTerms
            ? [
                new Paragraph({
                  text: "Zahlungsbedingungen:",
                  style: "Heading2",
                }),
                new Paragraph({
                  text: invoice.paymentTerms,
                }),
              ]
            : []),
          ...(invoice.notes
            ? [
                new Paragraph({
                  text: "Notizen:",
                  style: "Heading2",
                }),
                new Paragraph({
                  text: invoice.notes,
                }),
              ]
            : []),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return buffer;
};
