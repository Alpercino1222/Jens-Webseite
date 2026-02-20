import { describe, it, expect, beforeAll } from "vitest";
import { sendInvoiceEmail } from "./invoiceEmailService";

describe("Invoice Email Sending", () => {
  it("should send invoice email successfully", async () => {
    const testData = {
      invoiceNumber: "RG-TEST-001",
      customerName: "Test Kunde",
      customerEmail: "Alper.koc1987@gmail.com", // Admin email for testing
      total: 299.99,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    };

    const result = await sendInvoiceEmail(testData);
    
    expect(result).toBe(true);
  }, 30000); // 30 second timeout for email API
});
