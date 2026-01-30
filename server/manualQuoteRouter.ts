import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { createRequest } from "./db";
import { TRPCError } from "@trpc/server";

// Zod Schema für manuelle Anfrage-Erstellung
const manualQuoteSchema = z.object({
  contactName: z.string().min(1, "Name erforderlich"),
  contactEmail: z.string().email("Gültige E-Mail erforderlich"),
  contactPhone: z.string().optional(),
  postalCode: z.string().min(5).max(5, "PLZ muss 5 Zeichen lang sein"),
  city: z.string().min(1, "Stadt erforderlich"),
  services: z.array(z.string()).min(1, "Mindestens eine Dienstleistung erforderlich"),
  timeFrame: z.string().default("flexibel"),
  additionalNotes: z.string().optional(),
});

export const manualQuoteRouter = router({
  // Erstelle eine neue Anfrage manuell
  createManualRequest: protectedProcedure
    .input(manualQuoteSchema)
    .mutation(async ({ input, ctx }) => {
      // Nur Admins dürfen manuelle Anfragen erstellen
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Nur Admins können manuelle Anfragen erstellen",
        });
      }

      try {
        const requestId = await createRequest({
          services: input.services,
          postalCode: input.postalCode,
          city: input.city,
          timeFrame: input.timeFrame,
          contactName: input.contactName,
          contactEmail: input.contactEmail,
          contactPhone: input.contactPhone,
          additionalNotes: input.additionalNotes,
        });

        if (!requestId) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Anfrage konnte nicht erstellt werden",
          });
        }

        return {
          success: true,
          requestId,
          message: `Anfrage für ${input.contactName} erfolgreich erstellt`,
        };
      } catch (error) {
        console.error("[ManualQuoteRouter] Failed to create request:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Fehler beim Erstellen der Anfrage",
        });
      }
    }),
});
