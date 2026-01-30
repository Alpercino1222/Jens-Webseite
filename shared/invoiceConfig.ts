/**
 * Rechnungs-Konfiguration
 * 
 * Diese Datei enthält alle anpassbaren Einstellungen für Rechnungen.
 * Für neue Kunden/Projekte: Einfach die Werte hier ändern!
 */

export const INVOICE_CONFIG = {
  // ==================== FIRMEN-INFORMATIONEN ====================
  company: {
    name: "J.Company",
    fullName: "J.Company Garten und Gebäudeservice",
    owner: {
      name: "Jens Jezussek",
      title: "Inhaber",
    },
    address: {
      street: "Hochstraße 37",
      postalCode: "66280",
      city: "Sulzbach/Saar",
      country: "Deutschland",
    },
    contact: {
      phone: "+49 15510 734263",
      email: "info@j-company.de",
    },
  },

  // ==================== DESIGN-EINSTELLUNGEN ====================
  design: {
    // Primärfarbe (wird für Header, Buttons, Highlights verwendet)
    primaryColor: "#4CAF50",
    
    // Logo-Pfad (relativ zu client/public/)
    logoPath: "/logo.png",
    
    // Tagline unter dem Firmennamen
    tagline: "Zuverlässig. Professionell. Kundennah.",
  },

  // ==================== RECHTLICHE INFORMATIONEN ====================
  legal: {
    // Umsatzsteuer-Hinweis
    vatExemptText: "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
    
    // Zahlungsbedingungen (Standard)
    defaultPaymentTerms: "Zahlbar innerhalb von 14 Tagen nach Rechnungsdatum.",
  },

  // ==================== RECHNUNGS-EINSTELLUNGEN ====================
  invoice: {
    // Rechnungsnummer-Präfix (z.B. "RG-" für "RG-2026-001")
    numberPrefix: "RG",
    
    // Rechnungsnummer-Trennzeichen
    numberSeparator: "-",
    
    // Zahlungsfrist in Tagen
    paymentTermsDays: 14,
  },
};

/**
 * Hilfsfunktion: Rechnungsnummer generieren
 * Format: RG-2026-001
 */
export function generateInvoiceNumber(sequenceNumber: number): string {
  const year = new Date().getFullYear();
  const paddedNumber = sequenceNumber.toString().padStart(3, "0");
  return `${INVOICE_CONFIG.invoice.numberPrefix}${INVOICE_CONFIG.invoice.numberSeparator}${year}${INVOICE_CONFIG.invoice.numberSeparator}${paddedNumber}`;
}

/**
 * Hilfsfunktion: Fälligkeitsdatum berechnen
 */
export function calculateDueDate(invoiceDate: Date = new Date()): Date {
  const dueDate = new Date(invoiceDate);
  dueDate.setDate(dueDate.getDate() + INVOICE_CONFIG.invoice.paymentTermsDays);
  return dueDate;
}
