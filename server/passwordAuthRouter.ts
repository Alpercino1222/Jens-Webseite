import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-change-in-production";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

/**
 * Password Auth Router für E-Mail/Passwort Login
 * Funktioniert unabhängig von Manus OAuth
 */
export const passwordAuthRouter = router({
  /**
   * Registrierung mit E-Mail und Passwort
   * Nur ADMIN_EMAIL kann sich als Admin registrieren
   * Andere können sich nur mit Einladungs-Token registrieren
   */
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8, "Passwort muss mindestens 8 Zeichen haben"),
        name: z.string().min(2, "Name muss mindestens 2 Zeichen haben"),
        invitationToken: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { email, password, name, invitationToken } = input;

      // Prüfe ob E-Mail bereits existiert
      const existingUser = await (await getDb())!
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existingUser.length > 0) {
        throw new Error("Diese E-Mail-Adresse ist bereits registriert");
      }

      // Bestimme die Rolle
      let role: "admin" | "editor" | "viewer" | "user" = "user";
      let invitedBy: number | null = null;

      // Prüfe ob es die Admin-E-Mail ist
      if (ADMIN_EMAIL && email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        role = "admin";
      } else if (invitationToken) {
        // Prüfe Einladungs-Token
        const invitation = await (await getDb())!
          .select()
          .from(users)
          .where(eq(users.invitationToken, invitationToken))
          .limit(1);

        if (invitation.length === 0) {
          throw new Error("Ungültiger Einladungs-Link");
        }

        const invitedUser = invitation[0];
        
        // Prüfe ob Token abgelaufen ist
        if (invitedUser.invitationExpiry && new Date() > invitedUser.invitationExpiry) {
          throw new Error("Einladungs-Link ist abgelaufen");
        }

        // Aktualisiere den eingeladenen Benutzer
        role = invitedUser.role as "editor" | "viewer";
        invitedBy = invitedUser.invitedBy;

        // Lösche den Token und setze Status auf accepted
        await (await getDb())!
          .update(users)
          .set({
            invitationToken: null,
            invitationStatus: "accepted",
            email: email,
            name: name,
            passwordHash: await bcrypt.hash(password, 10),
            loginMethod: "password",
          })
          .where(eq(users.id, invitedUser.id));

        return { success: true, message: "Registrierung erfolgreich" };
      } else {
        // Keine Admin-E-Mail und kein Einladungs-Token
        throw new Error("Registrierung nur mit Einladung möglich");
      }

      // Hash Passwort
      const passwordHash = await bcrypt.hash(password, 10);

      // Erstelle Benutzer
      await (await getDb())!.insert(users).values({
        email: email,
        name: name,
        passwordHash: passwordHash,
        role: role,
        loginMethod: "password",
        invitationStatus: "accepted",
      });

      return { success: true, message: "Registrierung erfolgreich" };
    }),

  /**
   * Login mit E-Mail und Passwort
   */
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;

      // Finde Benutzer
      const userResult = await (await getDb())!
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (userResult.length === 0) {
        throw new Error("E-Mail oder Passwort falsch");
      }

      const user = userResult[0];

      // Prüfe ob Passwort gesetzt ist
      if (!user.passwordHash) {
        throw new Error("Bitte nutzen Sie den OAuth-Login");
      }

      // Prüfe Passwort
      const passwordValid = await bcrypt.compare(password, user.passwordHash);
      if (!passwordValid) {
        throw new Error("E-Mail oder Passwort falsch");
      }

      // Prüfe ob Einladung akzeptiert wurde
      if (user.invitationStatus === "pending") {
        throw new Error("Ihre Einladung wurde noch nicht akzeptiert");
      }

      // Aktualisiere lastSignedIn
      await (await getDb())!
        .update(users)
        .set({ lastSignedIn: new Date() })
        .where(eq(users.id, user.id));

      // Erstelle JWT Token
      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email,
          role: user.role,
        },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      // Setze Cookie
      if (ctx.res) {
        ctx.res.cookie("auth_token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 Tage
        });
      }

      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    }),

  /**
   * Logout
   */
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    if (ctx.res) {
      ctx.res.clearCookie("auth_token");
    }
    return { success: true };
  }),

  /**
   * Aktueller Benutzer
   */
  me: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      return null;
    }

    return {
      id: ctx.user.id,
      email: ctx.user.email,
      name: ctx.user.name,
      role: ctx.user.role,
    };
  }),
});
