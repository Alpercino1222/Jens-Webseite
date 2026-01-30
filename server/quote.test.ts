import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// Mock the database module
vi.mock("./db", () => ({
  createRequest: vi.fn().mockResolvedValue(1),
}));

import { notifyOwner } from "./_core/notification";
import { createRequest } from "./db";

function createContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

const validQuoteData = {
  services: ["gebaeudereinigung" as const],
  cleaningDetails: {
    objectType: "privat" as const,
    cleaningTypes: ["unterhaltsreinigung" as const, "glas" as const],
    frequency: "regelmaessig" as const,
    sizeDescription: "150 m² Wohnfläche",
  },
  location: {
    postalCode: "65843",
    city: "Sulzbach (Taunus)",
    timeFrame: "1_2_wochen" as const,
  },
  contact: {
    name: "Max Mustermann",
    email: "max@beispiel.de",
    phone: "0171 1234567",
    additionalNotes: "Bitte vormittags anrufen",
  },
};

describe("quote.submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should successfully submit a quote request", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.quote.submit(validQuoteData);

    expect(result.success).toBe(true);
    expect(result.message).toBe("Ihre Anfrage wurde erfolgreich übermittelt.");
    // requestId wird jetzt auch zurückgegeben wenn DB-Speicherung erfolgreich
    expect(notifyOwner).toHaveBeenCalledTimes(1);
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({
        title: expect.stringContaining("Neue Angebotsanfrage"),
        content: expect.stringContaining("Max Mustermann"),
      })
    );
  });

  it("should include all services in the notification", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const multiServiceData = {
      ...validQuoteData,
      services: ["gebaeudereinigung" as const, "gartenpflege" as const, "entruempelung" as const],
      gardenDetails: {
        objectType: "privat" as const,
        gardenSize: "mittel" as const,
        services: ["rasen_maehen" as const, "hecken_schneiden" as const],
        frequency: "regelmaessig" as const,
      },
      clearanceDetails: {
        objectType: "keller" as const,
        size: "2_3_raeume" as const,
        accessibility: "gut" as const,
        preferredTimeFrame: "Nächste Woche",
      },
    };

    await caller.quote.submit(multiServiceData);

    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.stringContaining("Gebäudereinigung"),
      })
    );
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.stringContaining("Gartenpflege"),
      })
    );
  });

  it("should validate required fields - missing services", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const invalidData = {
      ...validQuoteData,
      services: [],
    };

    await expect(caller.quote.submit(invalidData)).rejects.toThrow();
  });

  it("should validate postal code format", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const invalidData = {
      ...validQuoteData,
      location: {
        ...validQuoteData.location,
        postalCode: "123", // Too short
      },
    };

    await expect(caller.quote.submit(invalidData)).rejects.toThrow();
  });

  it("should validate email format", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const invalidData = {
      ...validQuoteData,
      contact: {
        ...validQuoteData.contact,
        email: "invalid-email",
      },
    };

    await expect(caller.quote.submit(invalidData)).rejects.toThrow();
  });

  it("should handle notification failure gracefully when DB also fails", async () => {
    // Mock beide Fehler: DB und Notification
    vi.mocked(notifyOwner).mockResolvedValueOnce(false);
    const { createRequest } = await import("./db");
    vi.mocked(createRequest).mockRejectedValueOnce(new Error("DB Error"));

    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Wenn DB fehlschlägt UND Notification fehlschlägt, sollte ein Fehler geworfen werden
    await expect(caller.quote.submit(validQuoteData)).rejects.toThrow(
      "Die Anfrage konnte nicht übermittelt werden"
    );
  });

  it("should succeed even if notification fails but DB works", async () => {
    vi.mocked(notifyOwner).mockResolvedValueOnce(false);

    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Wenn DB funktioniert aber Notification fehlschlägt, sollte es trotzdem erfolgreich sein
    const result = await caller.quote.submit(validQuoteData);
    expect(result.success).toBe(true);
  });

  it("should include contact details in notification", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    await caller.quote.submit(validQuoteData);

    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.stringContaining("max@beispiel.de"),
      })
    );
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.stringContaining("65843"),
      })
    );
  });

  it("should include location details in notification", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    await caller.quote.submit(validQuoteData);

    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.stringContaining("Sulzbach"),
      })
    );
  });

  it("should work without optional fields", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const minimalData = {
      services: ["gartenpflege" as const],
      location: {
        postalCode: "65843",
        city: "Sulzbach",
        timeFrame: "" as const,
      },
      contact: {
        name: "Test User",
        email: "test@test.de",
        phone: "",
        additionalNotes: "",
      },
    };

    const result = await caller.quote.submit(minimalData);

    expect(result.success).toBe(true);
  });
});
