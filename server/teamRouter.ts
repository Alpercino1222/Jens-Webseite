import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import crypto from "crypto";
import { notifyOwner } from "./_core/notification";
import { sendInvitationEmailViaSMTP } from "./smtpEmailService";

// Admin-only Procedure
const adminProcedure = protectedProcedure.use(async ({ ctx, next }: any) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const teamRouter = router({
  // Liste alle Mitarbeiter des Admins auf
  listTeamMembers: adminProcedure.query(async ({ ctx }: any) => {
    const database = await getDb();
    if (!database) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const members = await database
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        invitationStatus: users.invitationStatus,
        createdAt: users.createdAt,
        lastSignedIn: users.lastSignedIn,
      })
      .from(users)
      .where(eq(users.invitedBy, ctx.user.id));

    return members;
  }),

  // Mitarbeiter einladen
  inviteTeamMember: adminProcedure
    .input(
      z.object({
        email: z.string().email(),
        role: z.enum(["editor", "viewer"]),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Prüfe ob E-Mail bereits existiert
      const existingUser = await database
        .select()
        .from(users)
        .where(eq(users.email, input.email));

      if (existingUser.length > 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "User with this email already exists",
        });
      }

      // Generiere Einladungs-Token
      const invitationToken = crypto.randomBytes(32).toString("hex");
      const invitationExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 Tage

      // Erstelle Benutzer mit pending Status
      const result = await database.insert(users).values({
        openId: `invited_${invitationToken}`,
        email: input.email,
        role: input.role,
        invitedBy: ctx.user.id,
        invitationStatus: "pending",
        invitationToken,
        invitationExpiry,
      });

      // Sende Einladungs-E-Mail
      const invitationLink = `${process.env.VITE_FRONTEND_URL || "http://localhost:3000"}/accept-invitation?token=${invitationToken}`;
      
      await sendInvitationEmailViaSMTP(input.email, invitationLink, input.role);
      
      await notifyOwner({
        title: "Mitarbeiter eingeladen",
        content: `${input.email} wurde als ${input.role === "editor" ? "Editor" : "Viewer"} eingeladen.\n\nEinladungs-Link: ${invitationLink}`,
      });

      return {
        success: true,
        message: "Invitation sent successfully",
        invitationLink,
      };
    }),

  // Mitarbeiter-Rolle aktualisieren
  updateTeamMemberRole: adminProcedure
    .input(
      z.object({
        memberId: z.number(),
        role: z.enum(["editor", "viewer"]),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Prüfe ob Mitarbeiter vom Admin eingeladen wurde
      const member = await database
        .select()
        .from(users)
        .where(eq(users.id, input.memberId));

      if (member.length === 0) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      if (member[0].invitedBy !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only manage team members you invited",
        });
      }

      await database
        .update(users)
        .set({ role: input.role })
        .where(eq(users.id, input.memberId));

      return { success: true };
    }),

  // Mitarbeiter entfernen
  removeTeamMember: adminProcedure
    .input(z.object({ memberId: z.number() }))
    .mutation(async ({ ctx, input }: any) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Prüfe ob Mitarbeiter vom Admin eingeladen wurde
      const member = await database
        .select()
        .from(users)
        .where(eq(users.id, input.memberId));

      if (member.length === 0) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      if (member[0].invitedBy !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only remove team members you invited",
        });
      }

      // Lösche Mitarbeiter
      await database.delete(users).where(eq(users.id, input.memberId));

      return { success: true };
    }),

  // Admin-Transfer-Link generieren
  generateAdminTransferLink: adminProcedure.mutation(async ({ ctx }: any) => {
    const database = await getDb();
    if (!database) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    // Generiere Transfer-Token
    const transferToken = crypto.randomBytes(32).toString("hex");
    const transferExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 Stunden

    // Speichere Token im Admin-Benutzer
    await database
      .update(users)
      .set({
        invitationToken: transferToken,
        invitationExpiry: transferExpiry,
      })
      .where(eq(users.id, ctx.user.id));

    const transferLink = `${process.env.VITE_FRONTEND_URL || "http://localhost:3000"}/transfer-admin?token=${transferToken}`;

    return {
      success: true,
      transferLink,
      expiresIn: "24 hours",
    };
  }),

  // Admin-Transfer akzeptieren
  acceptAdminTransfer: protectedProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ ctx, input }: any) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Finde Admin mit Transfer-Token
      const adminUser = await database
        .select()
        .from(users)
        .where(
          and(
            eq(users.invitationToken, input.token),
            eq(users.role, "admin")
          )
        );

      if (adminUser.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Transfer link not found or expired",
        });
      }

      const admin = adminUser[0];

      // Prüfe Ablaufdatum
      if (admin.invitationExpiry && new Date() > admin.invitationExpiry) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Transfer link has expired",
        });
      }

      // Mache aktuellen Benutzer zum Admin
      await database
        .update(users)
        .set({
          role: "admin",
          invitedBy: null,
          invitationStatus: "accepted",
        })
        .where(eq(users.id, ctx.user.id));

      // Entferne alte Admin-Rolle vom ursprünglichen Admin
      await database
        .update(users)
        .set({
          role: "editor",
          invitationToken: null,
          invitationExpiry: null,
        })
        .where(eq(users.id, admin.id));

      return { success: true, message: "Admin transfer completed" };
    }),
});
