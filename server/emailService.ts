import { notifyOwner } from "./_core/notification";
import { 
  getRequestsNeedingFollowUp, 
  markFollowUpSent, 
  markReviewRequestSent,
  getRequestById 
} from "./db";
import { COMPANY_CONFIG, TEXTS } from "../shared/siteConfig";
import { RequestStatus } from "../drizzle/schema";

/**
 * Sende E-Mail über Manus Built-in API
 */
export async function sendEmail(to: string, subject: string, htmlContent: string): Promise<boolean> {
  try {
    console.log(`[Email] Attempting to send email to ${to}`);
    console.log(`[Email] API URL: ${process.env.BUILT_IN_FORGE_API_URL}`);
    console.log(`[Email] API Key present: ${!!process.env.BUILT_IN_FORGE_API_KEY}`);
    
    // Use Connect RPC protocol like notification service
    const baseUrl = process.env.BUILT_IN_FORGE_API_URL;
    if (!baseUrl) {
      console.error('[Email] BUILT_IN_FORGE_API_URL not configured');
      return false;
    }
    
    const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
    const endpoint = new URL("webdevtoken.v1.WebDevService/SendEmail", normalizedBase).toString();
    
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "accept": "application/json",
        "authorization": `Bearer ${process.env.BUILT_IN_FORGE_API_KEY}`,
        "content-type": "application/json",
        "connect-protocol-version": "1",
      },
      body: JSON.stringify({
        to,
        subject,
        html: htmlContent,
        from: `${COMPANY_CONFIG.name} <noreply@manus.im>`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Email] Failed to send email to ${to}:`, response.status, response.statusText, errorText);
      return false;
    }

    const responseData = await response.json();
    console.log(`[Email] Successfully sent to ${to}`, responseData);
    return true;
  } catch (error) {
    console.error(`[Email] Error sending email to ${to}:`, error);
    return false;
  }
}

/**
 * Sende Mitarbeiter-Einladungs-E-Mail
 */
export async function sendInvitationEmail(
  email: string,
  invitationLink: string,
  role: "editor" | "viewer"
): Promise<boolean> {
  const roleLabel = role === "editor" ? "Editor" : "Viewer";
  const roleDescription =
    role === "editor"
      ? "Sie können Anfragen bearbeiten und den Status ändern"
      : "Sie können Anfragen nur ansehen";

  const htmlContent = `
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #4CAF50;">Willkommen bei ${COMPANY_CONFIG.name}!</h2>
          
          <p>Sie wurden eingeladen, als <strong>${roleLabel}</strong> beizutreten.</p>
          
          <p><strong>Ihre Rolle:</strong></p>
          <p>${roleDescription}</p>
          
          <p style="margin-top: 30px;">
            <a href="${invitationLink}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
              Einladung akzeptieren
            </a>
          </p>
          
          <p style="margin-top: 30px; font-size: 12px; color: #999;">
            Dieser Link ist 7 Tage gültig. Falls Sie diese Einladung nicht erwartet haben, ignorieren Sie diese E-Mail.
          </p>
          
          <hr style="border: none; border-top: 1px solid #eee; margin-top: 40px;">
          <p style="font-size: 12px; color: #999;">
            ${COMPANY_CONFIG.name}<br>
            ${COMPANY_CONFIG.contact.email || COMPANY_CONFIG.contact.phone}
          </p>
        </div>
      </body>
    </html>
  `;

  return sendEmail(email, `Einladung: ${COMPANY_CONFIG.name}`, htmlContent);
}

// Label-Mappings
const SERVICE_LABELS: Record<string, string> = {
  gebaeudereinigung: 'Gebäudereinigung',
  gartenpflege: 'Gartenpflege',
  gartenbau: 'Gartenbau und Gartengestaltung',
  rollrasen: 'Rollrasen verlegen',
  entruempelung: 'Entrümpelung und Haushaltsauflösung',
};

/**
 * Sendet eine Follow-up E-Mail an den Kunden
 * Wird aufgerufen wenn Status "angebot_gesendet" seit 48h ohne Änderung
 */
export async function sendFollowUpEmail(requestId: number): Promise<boolean> {
  const request = await getRequestById(requestId);
  if (!request) {
    console.error(`[EmailService] Request ${requestId} not found`);
    return false;
  }

  const services = JSON.parse(request.services || "[]");
  const serviceNames = services.map((s: string) => SERVICE_LABELS[s] || s).join(", ");

  const emailContent = `
Guten Tag ${request.contactName},

vor einigen Tagen haben wir Ihnen ein Angebot für ${serviceNames} zugesendet.

Wir möchten gerne nachfragen, ob Sie noch Fragen haben oder weitere Informationen benötigen.

Gerne stehen wir Ihnen für ein persönliches Gespräch zur Verfügung:
📞 ${COMPANY_CONFIG.contact.phoneFormatted}

Wir freuen uns auf Ihre Rückmeldung!

Mit freundlichen Grüßen,
${COMPANY_CONFIG.owner.name}
${COMPANY_CONFIG.fullName}
  `.trim();

  // Sende E-Mail an den Betreiber (der kann sie dann an den Kunden weiterleiten)
  // In einer echten Implementierung würde hier direkt an den Kunden gesendet
  const notificationSent = await notifyOwner({
    title: `Follow-up für Anfrage #${requestId} - ${request.contactName}`,
    content: `
FOLLOW-UP ERINNERUNG
====================

Anfrage #${requestId} wartet seit 48 Stunden auf Antwort.

Kunde: ${request.contactName}
E-Mail: ${request.contactEmail}
${request.contactPhone ? `Telefon: ${request.contactPhone}` : ''}

Dienstleistungen: ${serviceNames}

---

Vorgeschlagener Follow-up Text:

${emailContent}
    `.trim(),
  });

  if (notificationSent) {
    await markFollowUpSent(requestId);
    console.log(`[EmailService] Follow-up sent for request ${requestId}`);
  }

  return notificationSent;
}

/**
 * Sendet eine Bewertungsanfrage an den Kunden
 * Wird aufgerufen wenn Status auf "erledigt" gesetzt wird
 */
export async function sendReviewRequestEmail(requestId: number): Promise<boolean> {
  const request = await getRequestById(requestId);
  if (!request) {
    console.error(`[EmailService] Request ${requestId} not found`);
    return false;
  }

  // Prüfe ob bereits eine Bewertungsanfrage gesendet wurde
  if (request.reviewRequestSentAt) {
    console.log(`[EmailService] Review request already sent for ${requestId}`);
    return true;
  }

  const services = JSON.parse(request.services || "[]");
  const serviceNames = services.map((s: string) => SERVICE_LABELS[s] || s).join(", ");

  const emailContent = `
Guten Tag ${request.contactName},

wir hoffen, dass Sie mit unserer Arbeit (${serviceNames}) zufrieden waren.

Ihre Meinung ist uns wichtig! Würden Sie uns eine kurze Bewertung hinterlassen?

Eine positive Bewertung hilft uns, noch mehr Kunden in der Region zu erreichen.

Vielen Dank für Ihr Vertrauen!

Mit freundlichen Grüßen,
${COMPANY_CONFIG.owner.name}
${COMPANY_CONFIG.fullName}
📞 ${COMPANY_CONFIG.contact.phoneFormatted}
  `.trim();

  // Sende E-Mail an den Betreiber
  const notificationSent = await notifyOwner({
    title: `Bewertungsanfrage für Anfrage #${requestId} - ${request.contactName}`,
    content: `
BEWERTUNGSANFRAGE
=================

Anfrage #${requestId} wurde als "Erledigt" markiert.

Kunde: ${request.contactName}
E-Mail: ${request.contactEmail}
${request.contactPhone ? `Telefon: ${request.contactPhone}` : ''}

Dienstleistungen: ${serviceNames}

---

Vorgeschlagener Bewertungsanfrage-Text:

${emailContent}
    `.trim(),
  });

  if (notificationSent) {
    await markReviewRequestSent(requestId);
    console.log(`[EmailService] Review request sent for request ${requestId}`);
  }

  return notificationSent;
}

/**
 * Prüft alle Anfragen die ein Follow-up benötigen
 * Sollte regelmäßig aufgerufen werden (z.B. via Cron-Job)
 */
export async function processFollowUps(): Promise<number> {
  const requestsNeedingFollowUp = await getRequestsNeedingFollowUp();
  let sentCount = 0;

  for (const request of requestsNeedingFollowUp) {
    const success = await sendFollowUpEmail(request.id);
    if (success) {
      sentCount++;
    }
  }

  console.log(`[EmailService] Processed ${sentCount} follow-ups`);
  return sentCount;
}
