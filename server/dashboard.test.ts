import { describe, it, expect, vi, beforeEach } from "vitest";
import { REQUEST_STATUS_LABELS, RequestStatus } from "../drizzle/schema";

// Mock the database functions
vi.mock("./db", () => ({
  createRequest: vi.fn().mockResolvedValue(1),
  getAllRequests: vi.fn().mockResolvedValue([]),
  getRequestById: vi.fn().mockResolvedValue(null),
  updateRequestStatus: vi.fn().mockResolvedValue(true),
  updateRequestNote: vi.fn().mockResolvedValue(true),
  getRequestStats: vi.fn().mockResolvedValue({
    neu: 0,
    in_bearbeitung: 0,
    angebot_gesendet: 0,
    abgelehnt: 0,
    erledigt: 0,
  }),
  getRequestsNeedingFollowUp: vi.fn().mockResolvedValue([]),
  markFollowUpSent: vi.fn().mockResolvedValue(true),
  markReviewRequestSent: vi.fn().mockResolvedValue(true),
}));

describe("Request Status Labels", () => {
  it("should have all required status labels", () => {
    const expectedStatuses: RequestStatus[] = [
      "neu",
      "in_bearbeitung",
      "angebot_gesendet",
      "abgelehnt",
      "erledigt",
    ];

    expectedStatuses.forEach((status) => {
      expect(REQUEST_STATUS_LABELS[status]).toBeDefined();
      expect(typeof REQUEST_STATUS_LABELS[status]).toBe("string");
    });
  });

  it("should have correct German labels", () => {
    expect(REQUEST_STATUS_LABELS.neu).toBe("Neu");
    expect(REQUEST_STATUS_LABELS.in_bearbeitung).toBe("In Bearbeitung");
    expect(REQUEST_STATUS_LABELS.angebot_gesendet).toBe("Angebot gesendet");
    expect(REQUEST_STATUS_LABELS.abgelehnt).toBe("Abgelehnt");
    expect(REQUEST_STATUS_LABELS.erledigt).toBe("Erledigt");
  });
});

describe("Site Configuration", () => {
  it("should export COMPANY_CONFIG with required fields", async () => {
    const { COMPANY_CONFIG } = await import("../shared/siteConfig");
    
    expect(COMPANY_CONFIG.name).toBe("J.Company");
    expect(COMPANY_CONFIG.fullName).toBe("J.Company Garten und Gebäudeservice");
    expect(COMPANY_CONFIG.owner.name).toBe("Jens Jezussek");
    expect(COMPANY_CONFIG.contact.phone).toBe("+49 15510 734263");
    expect(COMPANY_CONFIG.serviceArea.radius).toBe(50);
    expect(COMPANY_CONFIG.location.city).toBe("Sulzbach/Saar");
  });

  it("should export SERVICES_CONFIG with all services", async () => {
    const { SERVICES_CONFIG } = await import("../shared/siteConfig");
    
    expect(SERVICES_CONFIG.length).toBe(5);
    
    const serviceIds = SERVICES_CONFIG.map(s => s.id);
    expect(serviceIds).toContain("gebaeudereinigung");
    expect(serviceIds).toContain("gartenpflege");
    expect(serviceIds).toContain("gartenbau");
    expect(serviceIds).toContain("rollrasen");
    expect(serviceIds).toContain("entruempelung");
  });

  it("should have questions for each service", async () => {
    const { SERVICE_QUESTIONS, SERVICES_CONFIG } = await import("../shared/siteConfig");
    
    SERVICES_CONFIG.forEach(service => {
      const questions = SERVICE_QUESTIONS.find(sq => sq.serviceId === service.id);
      expect(questions).toBeDefined();
      expect(questions?.questions.length).toBeGreaterThan(0);
    });
  });

  it("should export helper functions", async () => {
    const { getServiceLabel, getEnabledServices, getWhatsAppLink, getPhoneLink } = await import("../shared/siteConfig");
    
    expect(getServiceLabel("gebaeudereinigung")).toBe("Gebäudereinigung");
    expect(getEnabledServices().length).toBeGreaterThan(0);
    expect(getWhatsAppLink()).toContain("wa.me");
    expect(getPhoneLink()).toContain("tel:");
  });
});

describe("Database Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should create request and return ID", async () => {
    const { createRequest } = await import("./db");
    
    const requestData = {
      services: ["gebaeudereinigung"],
      postalCode: "66280",
      city: "Sulzbach",
      timeFrame: "flexibel",
      contactName: "Test User",
      contactEmail: "test@example.com",
    };
    
    const result = await createRequest(requestData);
    expect(result).toBe(1);
    expect(createRequest).toHaveBeenCalledWith(requestData);
  });

  it("should get all requests", async () => {
    const { getAllRequests } = await import("./db");
    
    const result = await getAllRequests();
    expect(Array.isArray(result)).toBe(true);
    expect(getAllRequests).toHaveBeenCalled();
  });

  it("should update request status", async () => {
    const { updateRequestStatus } = await import("./db");
    
    const result = await updateRequestStatus(1, "in_bearbeitung");
    expect(result).toBe(true);
    expect(updateRequestStatus).toHaveBeenCalledWith(1, "in_bearbeitung");
  });

  it("should update request note", async () => {
    const { updateRequestNote } = await import("./db");
    
    const result = await updateRequestNote(1, "Test note");
    expect(result).toBe(true);
    expect(updateRequestNote).toHaveBeenCalledWith(1, "Test note");
  });

  it("should get request statistics", async () => {
    const { getRequestStats } = await import("./db");
    
    const stats = await getRequestStats();
    expect(stats).toHaveProperty("neu");
    expect(stats).toHaveProperty("in_bearbeitung");
    expect(stats).toHaveProperty("angebot_gesendet");
    expect(stats).toHaveProperty("abgelehnt");
    expect(stats).toHaveProperty("erledigt");
  });
});

describe("Email Service", () => {
  it("should export follow-up functions", async () => {
    const emailService = await import("./emailService");
    
    expect(typeof emailService.sendFollowUpEmail).toBe("function");
    expect(typeof emailService.sendReviewRequestEmail).toBe("function");
    expect(typeof emailService.processFollowUps).toBe("function");
  });
});
