import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  getAllRequests,
  getRequestById,
  updateRequestStatus,
  updateRequestNote,
  getRequestStats,
  CreateRequestData,
} from "./db";
import { sendReviewRequestEmail } from "./emailService";
import { RequestStatus, REQUEST_STATUS_LABELS } from "../drizzle/schema";

// Schema für Status-Update
const statusSchema = z.enum([
  "neu",
  "in_bearbeitung",
  "angebot_gesendet",
  "abgelehnt",
  "erledigt",
]);

// Helper: Prüft ob User Admin/Owner ist
function requireAdmin(ctx: { user?: { role?: string } | null }) {
  if (!ctx.user || ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Zugriff verweigert. Nur für Betreiber.",
    });
  }
}

export const dashboardRouter = router({
  // Alle Anfragen abrufen (mit optionalem Status-Filter)
  getRequests: publicProcedure
    .input(
      z.object({
        status: statusSchema.optional(),
      }).optional()
    )
    .query(async ({ ctx, input }) => {
      // Public access for demo
      const statusFilter = input?.status as RequestStatus | undefined;
      const requests = await getAllRequests(statusFilter);
      
      // Parse JSON-Felder für Frontend
      return requests.map((req) => ({
        ...req,
        services: JSON.parse(req.services || "[]"),
        cleaningDetails: req.cleaningDetails ? JSON.parse(req.cleaningDetails) : null,
        gardenDetails: req.gardenDetails ? JSON.parse(req.gardenDetails) : null,
        clearanceDetails: req.clearanceDetails ? JSON.parse(req.clearanceDetails) : null,
      }));
    }),

  // Einzelne Anfrage abrufen
  getRequest: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      // Public access for demo
      const request = await getRequestById(input.id);
      
      if (!request) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Anfrage nicht gefunden.",
        });
      }
      
      // Parse JSON-Felder
      return {
        ...request,
        services: JSON.parse(request.services || "[]"),
        cleaningDetails: request.cleaningDetails ? JSON.parse(request.cleaningDetails) : null,
        gardenDetails: request.gardenDetails ? JSON.parse(request.gardenDetails) : null,
        clearanceDetails: request.clearanceDetails ? JSON.parse(request.clearanceDetails) : null,
        photoUrls: request.photoUrls ? JSON.parse(request.photoUrls) : [],
      };
    }),

  // Status einer Anfrage ändern
  updateStatus: publicProcedure
    .input(
      z.object({
        id: z.number(),
        status: statusSchema,
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Public access for demo
      const success = await updateRequestStatus(input.id, input.status);
      
      if (!success) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Status konnte nicht aktualisiert werden.",
        });
      }
      
      // Automatische Bewertungsanfrage bei Status "erledigt"
      if (input.status === "erledigt") {
        try {
          await sendReviewRequestEmail(input.id);
        } catch (error) {
          console.error("[Dashboard] Failed to send review request:", error);
          // Fehler nicht an Frontend weitergeben, Status wurde trotzdem geändert
        }
      }
      
      return {
        success: true,
        message: `Status auf "${REQUEST_STATUS_LABELS[input.status]}" geändert.`,
      };
    }),

  // Interne Notiz aktualisieren (auch public für Demo)
  updateNote: publicProcedure
    .input(
      z.object({
        id: z.number(),
        note: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Public access for demo
      const success = await updateRequestNote(input.id, input.note);
      
      if (!success) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Notiz konnte nicht gespeichert werden.",
        });
      }
      
      return {
        success: true,
        message: "Notiz gespeichert.",
      };
    }),

  // Statistiken abrufen
  getStats: publicProcedure.query(async ({ ctx }) => {
    // Public access for demo
    const stats = await getRequestStats();
    const total = Object.values(stats).reduce((sum, count) => sum + count, 0);
    
    return {
      ...stats,
      total,
    };
  }),

  // Status-Labels abrufen (für Frontend)
  getStatusLabels: publicProcedure.query(() => {
    return REQUEST_STATUS_LABELS;
  }),
});
