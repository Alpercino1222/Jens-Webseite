import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { notifyOwner } from "./_core/notification";
import { sendEmailViaResend } from "./resendEmailService";
import { ENV } from "./_core/env";
import { TRPCError } from "@trpc/server";
import { createRequest } from "./db";
import { COMPANY_CONFIG } from "../shared/siteConfig";

// Zod Schemas für Validierung
const serviceTypeSchema = z.enum([
  'gebaeudereinigung',
  'gartenpflege',
  'gartenbau',
  'rollrasen',
  'entruempelung',
]);

const cleaningDetailsSchema = z.object({
  objectType: z.enum(['privat', 'gewerbe', 'hausverwaltung', 'oeffentlich', '']),
  cleaningTypes: z.array(z.enum(['unterhaltsreinigung', 'treppenhaus', 'buero', 'glas', 'sonderreinigung'])),
  frequency: z.enum(['einmalig', 'regelmaessig', '']),
  sizeDescription: z.string(),
}).optional();

const gardenDetailsSchema = z.object({
  objectType: z.enum(['privat', 'gewerbe', '']),
  gardenSize: z.enum(['klein', 'mittel', 'gross', 'sehr_gross', '']),
  services: z.array(z.enum([
    'rasen_maehen', 'hecken_schneiden', 'baeume_schneiden', 'unkraut_entfernen',
    'bepflanzung', 'bewaesserung', 'neuanlage', 'umgestaltung', 'terrasse', 'wege'
  ])),
  frequency: z.enum(['einmalig', 'regelmaessig', '']),
}).optional();

const clearanceDetailsSchema = z.object({
  objectType: z.enum(['wohnung', 'haus', 'keller', 'garage', 'gewerbe', '']),
  size: z.enum(['1_raum', '2_3_raeume', '4_5_raeume', 'mehr_als_5', '']),
  accessibility: z.enum(['gut', 'eingeschraenkt', 'schwierig', '']),
  preferredTimeFrame: z.string(),
}).optional();

const locationSchema = z.object({
  postalCode: z.string().min(5).max(5),
  city: z.string().min(1),
  timeFrame: z.enum(['sofort', '1_2_wochen', '1_monat', 'flexibel', '']),
});

const contactSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string(),
  additionalNotes: z.string(),
});

const quoteRequestSchema = z.object({
  services: z.array(serviceTypeSchema).min(1),
  cleaningDetails: cleaningDetailsSchema,
  gardenDetails: gardenDetailsSchema,
  clearanceDetails: clearanceDetailsSchema,
  location: locationSchema,
  contact: contactSchema,
});

// Label-Mappings für die E-Mail-Formatierung
const SERVICE_LABELS: Record<string, string> = {
  gebaeudereinigung: 'Gebäudereinigung',
  gartenpflege: 'Gartenpflege',
  gartenbau: 'Gartenbau und Gartengestaltung',
  rollrasen: 'Rollrasen verlegen',
  entruempelung: 'Entrümpelung und Haushaltsauflösung',
};

const OBJECT_TYPE_LABELS: Record<string, string> = {
  privat: 'Privat',
  gewerbe: 'Gewerbe',
  hausverwaltung: 'Hausverwaltung',
  oeffentlich: 'Öffentlich',
};

const CLEANING_TYPE_LABELS: Record<string, string> = {
  unterhaltsreinigung: 'Unterhaltsreinigung',
  treppenhaus: 'Treppenhausreinigung',
  buero: 'Büroreinigung',
  glas: 'Glasreinigung',
  sonderreinigung: 'Sonderreinigung',
};

const FREQUENCY_LABELS: Record<string, string> = {
  einmalig: 'Einmalig',
  regelmaessig: 'Regelmäßig',
};

const GARDEN_SIZE_LABELS: Record<string, string> = {
  klein: 'Klein (bis 200 m²)',
  mittel: 'Mittel (200-500 m²)',
  gross: 'Groß (500-1000 m²)',
  sehr_gross: 'Sehr groß (über 1000 m²)',
};

const GARDEN_SERVICE_LABELS: Record<string, string> = {
  rasen_maehen: 'Rasen mähen',
  hecken_schneiden: 'Hecken schneiden',
  baeume_schneiden: 'Bäume/Sträucher schneiden',
  unkraut_entfernen: 'Unkraut entfernen',
  bepflanzung: 'Bepflanzung',
  bewaesserung: 'Bewässerungssystem',
  neuanlage: 'Neuanlage Garten',
  umgestaltung: 'Umgestaltung',
  terrasse: 'Terrasse/Pflasterarbeiten',
  wege: 'Wege anlegen',
};

const CLEARANCE_OBJECT_LABELS: Record<string, string> = {
  wohnung: 'Wohnung',
  haus: 'Haus',
  keller: 'Keller',
  garage: 'Garage',
  gewerbe: 'Gewerbe',
};

const CLEARANCE_SIZE_LABELS: Record<string, string> = {
  '1_raum': '1 Raum',
  '2_3_raeume': '2-3 Räume',
  '4_5_raeume': '4-5 Räume',
  'mehr_als_5': 'Mehr als 5 Räume',
};

const ACCESSIBILITY_LABELS: Record<string, string> = {
  gut: 'Gut zugänglich (Erdgeschoss/Aufzug)',
  eingeschraenkt: 'Eingeschränkt (Treppen)',
  schwierig: 'Schwierig (enge Treppen/kein Aufzug)',
};

const TIME_FRAME_LABELS: Record<string, string> = {
  sofort: 'So schnell wie möglich',
  '1_2_wochen': 'In 1-2 Wochen',
  '1_monat': 'Innerhalb eines Monats',
  flexibel: 'Flexibel / Nach Absprache',
};

// Funktion zur Formatierung der E-Mail
function formatQuoteEmail(data: z.infer<typeof quoteRequestSchema>): string {
  const lines: string[] = [];
  const timestamp = new Date().toLocaleString('de-DE', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  lines.push(`📋 NEUE ANGEBOTSANFRAGE`);
  lines.push(`Eingegangen am: ${timestamp}`);
  lines.push('');
  lines.push('═══════════════════════════════════════');
  lines.push('');

  // Kontaktdaten
  lines.push('👤 KONTAKTDATEN');
  lines.push('───────────────────────────────────────');
  lines.push(`Name: ${data.contact.name}`);
  lines.push(`E-Mail: ${data.contact.email}`);
  if (data.contact.phone) {
    lines.push(`Telefon: ${data.contact.phone}`);
  }
  lines.push('');

  // Einsatzort
  lines.push('📍 EINSATZORT');
  lines.push('───────────────────────────────────────');
  lines.push(`PLZ: ${data.location.postalCode}`);
  lines.push(`Ort: ${data.location.city}`);
  if (data.location.timeFrame) {
    lines.push(`Gewünschter Zeitrahmen: ${TIME_FRAME_LABELS[data.location.timeFrame] || data.location.timeFrame}`);
  }
  lines.push('');

  // Gewählte Dienstleistungen
  lines.push('✅ GEWÄHLTE DIENSTLEISTUNGEN');
  lines.push('───────────────────────────────────────');
  data.services.forEach(service => {
    lines.push(`• ${SERVICE_LABELS[service] || service}`);
  });
  lines.push('');

  // Gebäudereinigung Details
  if (data.services.includes('gebaeudereinigung') && data.cleaningDetails) {
    lines.push('🏢 GEBÄUDEREINIGUNG - DETAILS');
    lines.push('───────────────────────────────────────');
    if (data.cleaningDetails.objectType) {
      lines.push(`Objektart: ${OBJECT_TYPE_LABELS[data.cleaningDetails.objectType] || data.cleaningDetails.objectType}`);
    }
    if (data.cleaningDetails.cleaningTypes.length > 0) {
      lines.push(`Reinigungsarten: ${data.cleaningDetails.cleaningTypes.map(t => CLEANING_TYPE_LABELS[t] || t).join(', ')}`);
    }
    if (data.cleaningDetails.frequency) {
      lines.push(`Häufigkeit: ${FREQUENCY_LABELS[data.cleaningDetails.frequency] || data.cleaningDetails.frequency}`);
    }
    if (data.cleaningDetails.sizeDescription) {
      lines.push(`Größe/Umfang: ${data.cleaningDetails.sizeDescription}`);
    }
    lines.push('');
  }

  // Garten Details
  const hasGardenServices = data.services.some(s => ['gartenpflege', 'gartenbau', 'rollrasen'].includes(s));
  if (hasGardenServices && data.gardenDetails) {
    lines.push('🌳 GARTENARBEITEN - DETAILS');
    lines.push('───────────────────────────────────────');
    lines.push(`Dienstleistungen: ${data.services.filter(s => ['gartenpflege', 'gartenbau', 'rollrasen'].includes(s)).map(s => SERVICE_LABELS[s]).join(', ')}`);
    if (data.gardenDetails.objectType) {
      lines.push(`Objektart: ${OBJECT_TYPE_LABELS[data.gardenDetails.objectType] || data.gardenDetails.objectType}`);
    }
    if (data.gardenDetails.gardenSize) {
      lines.push(`Gartengröße: ${GARDEN_SIZE_LABELS[data.gardenDetails.gardenSize] || data.gardenDetails.gardenSize}`);
    }
    if (data.gardenDetails.services.length > 0) {
      lines.push(`Gewünschte Leistungen: ${data.gardenDetails.services.map(s => GARDEN_SERVICE_LABELS[s] || s).join(', ')}`);
    }
    if (data.gardenDetails.frequency) {
      lines.push(`Häufigkeit: ${FREQUENCY_LABELS[data.gardenDetails.frequency] || data.gardenDetails.frequency}`);
    }
    lines.push('');
  }

  // Entrümpelung Details
  if (data.services.includes('entruempelung') && data.clearanceDetails) {
    lines.push('🗑️ ENTRÜMPELUNG - DETAILS');
    lines.push('───────────────────────────────────────');
    if (data.clearanceDetails.objectType) {
      lines.push(`Objektart: ${CLEARANCE_OBJECT_LABELS[data.clearanceDetails.objectType] || data.clearanceDetails.objectType}`);
    }
    if (data.clearanceDetails.size) {
      lines.push(`Größe: ${CLEARANCE_SIZE_LABELS[data.clearanceDetails.size] || data.clearanceDetails.size}`);
    }
    if (data.clearanceDetails.accessibility) {
      lines.push(`Zugänglichkeit: ${ACCESSIBILITY_LABELS[data.clearanceDetails.accessibility] || data.clearanceDetails.accessibility}`);
    }
    if (data.clearanceDetails.preferredTimeFrame) {
      lines.push(`Gewünschter Zeitraum: ${data.clearanceDetails.preferredTimeFrame}`);
    }
    lines.push('');
  }

  // Zusätzliche Hinweise
  if (data.contact.additionalNotes) {
    lines.push('📝 ZUSÄTZLICHE HINWEISE');
    lines.push('───────────────────────────────────────');
    lines.push(data.contact.additionalNotes);
    lines.push('');
  }

  lines.push('═══════════════════════════════════════');
  lines.push('');
  lines.push('Diese Anfrage wurde über die Webseite von');
  lines.push('J.Company Garten und Gebäudeservice übermittelt.');

  return lines.join('\n');
}

// Kurze E-Mail-Benachrichtigung für den Betreiber
function formatShortNotificationEmail(data: z.infer<typeof quoteRequestSchema>, requestId: number): string {
  const lines: string[] = [];
  const timestamp = new Date().toLocaleString('de-DE', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  lines.push(`Hallo ${COMPANY_CONFIG.owner.name},`);
  lines.push('');
  lines.push('Sie haben eine neue Angebotsanfrage erhalten:');
  lines.push('');
  lines.push(`👤 Name: ${data.contact.name}`);
  lines.push(`📧 E-Mail: ${data.contact.email}`);
  if (data.contact.phone) {
    lines.push(`📞 Telefon: ${data.contact.phone}`);
  }
  lines.push(`📍 Ort: ${data.location.postalCode} ${data.location.city}`);
  lines.push('');
  lines.push(`✅ Dienstleistungen: ${data.services.map(s => SERVICE_LABELS[s] || s).join(', ')}`);
  lines.push('');
  lines.push(`📅 Eingegangen am: ${timestamp}`);
  lines.push('');
  lines.push('───────────────────────────────────────');
  lines.push('');
  lines.push(`🔗 Anfrage im Dashboard ansehen: Anfrage #${requestId}`);
  lines.push('');
  lines.push('Mit freundlichen Grüßen,');
  lines.push(`Ihr ${COMPANY_CONFIG.fullName} System`);

  return lines.join('\n');
}

export const quoteRouter = router({
  submit: publicProcedure
    .input(quoteRequestSchema)
    .mutation(async ({ input }) => {
      // 1. Speichere Anfrage in der Datenbank
      let requestId: number | null = null;
      try {
        requestId = await createRequest({
          services: input.services,
          cleaningDetails: input.cleaningDetails,
          gardenDetails: input.gardenDetails,
          clearanceDetails: input.clearanceDetails,
          postalCode: input.location.postalCode,
          city: input.location.city,
          timeFrame: input.location.timeFrame || 'flexibel',
          contactName: input.contact.name,
          contactEmail: input.contact.email,
          contactPhone: input.contact.phone || undefined,
          additionalNotes: input.contact.additionalNotes || undefined,
        });
      } catch (error) {
        console.error('[QuoteRouter] Failed to save request to database:', error);
        // Weiter mit E-Mail-Versand auch wenn DB fehlschlägt
      }

      // 2. Sende kurze Benachrichtigungs-E-Mail an den Betreiber
      const emailContent = requestId 
        ? formatShortNotificationEmail(input, requestId)
        : formatQuoteEmail(input); // Fallback zur ausführlichen E-Mail wenn keine DB
      
      const emailTitle = `Neue Angebotsanfrage: ${input.contact.name} - ${input.services.map(s => SERVICE_LABELS[s] || s).join(', ')}`;

      // Versuche zuerst Resend-Email zu versenden
      const adminEmail = ENV.adminEmail;
      let notificationSent = false;
      
      console.log(`[QuoteRouter] Admin email: ${adminEmail}`);
      console.log(`[QuoteRouter] Resend configured: ${!!process.env.RESEND_API_KEY}`);
      
      if (adminEmail) {
        try {
          const htmlContent = `<html><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;"><div style="max-width: 600px; margin: 0 auto; padding: 20px;"><h2 style="color: #4CAF50;">Neue Angebotsanfrage</h2><pre style="background-color: #f5f5f5; padding: 15px; border-radius: 4px; overflow-x: auto;">${emailContent}</pre><hr style="border: none; border-top: 1px solid #eee; margin-top: 40px;"><p style="font-size: 12px; color: #999;">${COMPANY_CONFIG.fullName}<br>${COMPANY_CONFIG.contact.phone}</p></div></body></html>`;
          
          console.log(`[QuoteRouter] Sending Resend email to ${adminEmail}...`);
          notificationSent = await sendEmailViaResend(
            adminEmail,
            emailTitle,
            htmlContent,
            emailContent
          );
          console.log(`[QuoteRouter] Resend result: ${notificationSent}`);
        } catch (err) {
          console.error(`[QuoteRouter] Resend error:`, err);
          notificationSent = false;
        }
      }
      
      // Fallback zu Manus Notification Service
      if (!notificationSent) {
        console.log(`[QuoteRouter] Fallback to Manus notification...`);
        try {
          notificationSent = await notifyOwner({
            title: emailTitle,
            content: emailContent,
          });
          console.log(`[QuoteRouter] Manus result: ${notificationSent}`);
        } catch (err) {
          console.error(`[QuoteRouter] Notification error:`, err);
        }
      }

      // Always require notification to be sent
      if (!notificationSent) {
        console.error(`[QuoteRouter] CRITICAL: Notification failed! Resend and Manus both failed.`);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Die Anfrage konnte nicht übermittelt werden. Bitte versuchen Sie es später erneut.',
        });
      }

      return {
        success: true,
        message: 'Ihre Anfrage wurde erfolgreich übermittelt.',
        requestId: requestId || undefined,
      };
    }),
});
