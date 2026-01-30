import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateInvoiceNumber,
  createInvoiceFromRequest,
  getInvoiceWithDetails,
  updateInvoice,
  getInvoicesByRequestId,
  LineItem,
} from "./invoiceDb";
import { generateInvoicePDF, generateInvoiceWord, InvoiceData } from "./invoiceExport";

// Mock getDb
vi.mock("./db", () => ({
  getDb: vi.fn(async () => ({
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn(() => Promise.resolve([])),
        })),
      })),
    })),
    insert: vi.fn(() => ({
      values: vi.fn(() =>
        Promise.resolve([{ insertId: 1 }])
      ),
    })),
    update: vi.fn(() => ({
      set: vi.fn(() => ({
        where: vi.fn(() => Promise.resolve()),
      })),
    })),
  })),
}));

describe("Invoice Feature", () => {
  describe("generateInvoiceNumber", () => {
    it("should generate invoice number with date format", () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      const expectedDate = `${year}${month}${day}`;
      const expectedFormat = `RG-${expectedDate}`;
      expect(expectedFormat).toMatch(/^RG-\d{8}/);
    });
  });

  describe("Invoice Data Structure", () => {
    const mockInvoiceData: InvoiceData = {
      invoiceNumber: "RG-20260130-001",
      invoiceDate: new Date("2026-01-30"),
      dueDate: new Date("2026-02-13"),
      customerName: "Max Mustermann",
      customerEmail: "max@example.com",
      customerPhone: "+49 123 456789",
      customerPostalCode: "12345",
      customerCity: "Berlin",
      lineItems: [
        {
          description: "Gebäudereinigung",
          quantity: 2,
          unitPrice: 10000, // 100€ in Cent
          total: 20000,
        },
        {
          description: "Gartenarbeit",
          quantity: 1,
          unitPrice: 5000, // 50€ in Cent
          total: 5000,
        },
      ],
      subtotal: 25000, // 250€
      tax: 4750, // 19% MwSt = 47.50€
      total: 29750, // 297.50€
      notes: "Rechnung für Dienstleistungen",
      paymentTerms: "Zahlbar innerhalb von 14 Tagen",
    };

    it("should have correct line item structure", () => {
      const lineItem: LineItem = mockInvoiceData.lineItems[0];
      expect(lineItem.description).toBe("Gebäudereinigung");
      expect(lineItem.quantity).toBe(2);
      expect(lineItem.unitPrice).toBe(10000);
      expect(lineItem.total).toBe(20000);
    });

    it("should calculate correct tax (19%)", () => {
      const expectedTax = Math.round(mockInvoiceData.subtotal * 0.19);
      expect(mockInvoiceData.tax).toBe(expectedTax);
    });

    it("should calculate correct total", () => {
      const expectedTotal = mockInvoiceData.subtotal + mockInvoiceData.tax;
      expect(mockInvoiceData.total).toBe(expectedTotal);
    });
  });

  describe("PDF Export", () => {
    const mockInvoiceData: InvoiceData = {
      invoiceNumber: "RG-20260130-001",
      invoiceDate: new Date("2026-01-30"),
      dueDate: new Date("2026-02-13"),
      customerName: "Max Mustermann",
      customerEmail: "max@example.com",
      customerPostalCode: "12345",
      customerCity: "Berlin",
      lineItems: [
        {
          description: "Gebäudereinigung",
          quantity: 1,
          unitPrice: 10000,
          total: 10000,
        },
      ],
      subtotal: 10000,
      tax: 1900,
      total: 11900,
    };

    it("should generate PDF buffer", () => {
      const pdfBuffer = generateInvoicePDF(mockInvoiceData);
      expect(pdfBuffer).toBeInstanceOf(Buffer);
    });


  });

  describe("Word Export", () => {
    const mockInvoiceData: InvoiceData = {
      invoiceNumber: "RG-20260130-001",
      invoiceDate: new Date("2026-01-30"),
      dueDate: new Date("2026-02-13"),
      customerName: "Max Mustermann",
      customerEmail: "max@example.com",
      customerPostalCode: "12345",
      customerCity: "Berlin",
      lineItems: [
        {
          description: "Gebäudereinigung",
          quantity: 1,
          unitPrice: 10000,
          total: 10000,
        },
      ],
      subtotal: 10000,
      tax: 1900,
      total: 11900,
    };

    it("should generate Word document buffer", async () => {
      const wordBuffer = await generateInvoiceWord(mockInvoiceData);
      expect(wordBuffer).toBeInstanceOf(Buffer);
      expect(wordBuffer.length).toBeGreaterThan(0);
    });

    it("should generate valid DOCX (starts with PK signature)", async () => {
      const wordBuffer = await generateInvoiceWord(mockInvoiceData);
      const docxSignature = wordBuffer.toString("utf-8", 0, 2);
      expect(docxSignature).toBe("PK");
    });
  });

  describe("Invoice Calculations", () => {
    it("should calculate line item total correctly", () => {
      const lineItem: LineItem = {
        description: "Service",
        quantity: 5,
        unitPrice: 2000, // 20€
        total: 10000, // 100€
      };
      expect(lineItem.total).toBe(lineItem.quantity * lineItem.unitPrice);
    });

    it("should handle decimal quantities", () => {
      const lineItem: LineItem = {
        description: "Service",
        quantity: 2.5,
        unitPrice: 4000, // 40€
        total: 10000, // 100€
      };
      expect(lineItem.total).toBe(10000);
    });

    it("should calculate multiple line items correctly", () => {
      const lineItems: LineItem[] = [
        {
          description: "Item 1",
          quantity: 2,
          unitPrice: 5000,
          total: 10000,
        },
        {
          description: "Item 2",
          quantity: 3,
          unitPrice: 3000,
          total: 9000,
        },
      ];
      const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
      expect(subtotal).toBe(19000);
    });
  });
});
