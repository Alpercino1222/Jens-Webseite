import nodemailer from "nodemailer";
import { COMPANY_CONFIG } from "../shared/siteConfig";

/**
 * SMTP-basierter E-Mail-Service
 * Nutzt die Umgebungsvariablen des Kunden für seinen eigenen E-Mail-Server
 * 
 * Benötigte Umgebungsvariablen:
 * - SMTP_HOST: SMTP Server Host (z.B. smtp.gmail.com, mail.domain.de)
 * - SMTP_PORT: SMTP Port (z.B. 587 für TLS, 465 für SSL)
 * - SMTP_USER: SMTP Benutzername (meist die E-Mail-Adresse)
 * - SMTP_PASSWORD: SMTP Passwort
 * - SMTP_FROM_EMAIL: Absender E-Mail (z.B. info@j-company.de)
 */

// Prüfe ob SMTP konfiguriert ist
export const isSmtpConfigured = (): boolean => {
  return !!(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASSWORD
  );
};

// Erstelle Transporter basierend auf Umgebungsvariablen
const createTransporter = () => {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASSWORD;

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.warn("[SMTP] Missing SMTP configuration. E-mails will not be sent.");
    return null;
  }

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
};

/**
 * Sende Einladungs-E-Mail an Mitarbeiter
 */
export const sendInvitationEmailViaSMTP = async (
  toEmail: string,
  invitationLink: string,
  role: "editor" | "viewer"
) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.error("[SMTP] No transporter configured. Cannot send invitation email.");
    return false;
  }

  const roleLabel = role === "editor" ? "Editor" : "Viewer";
  const roleDescription =
    role === "editor"
      ? "Sie können Anfragen bearbeiten, Status ändern und Notizen hinzufügen."
      : "Sie können Anfragen ansehen, aber nicht bearbeiten.";

  const fromEmail = process.env.SMTP_FROM_EMAIL || COMPANY_CONFIG.contact.email;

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
          
          <p style="margin-top: 40px; color: #666;">
            Oder kopieren Sie diesen Link in Ihren Browser:<br>
            <code>${invitationLink}</code>
          </p>
          
          <hr style="border: none; border-top: 1px solid #eee; margin-top: 40px;">
          <p style="font-size: 12px; color: #999;">
            ${COMPANY_CONFIG.name}<br>
            ${COMPANY_CONFIG.contact.phone}
          </p>
        </div>
      </body>
    </html>
  `;

  try {
    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject: `Einladung zu ${COMPANY_CONFIG.name}`,
      html: htmlContent,
      text: `Willkommen bei ${COMPANY_CONFIG.name}!\n\nSie wurden als ${roleLabel} eingeladen.\n\nBitte klicken Sie auf diesen Link um die Einladung zu akzeptieren:\n${invitationLink}`,
    });

    console.log(`[SMTP] Invitation email sent to ${toEmail}`);
    return true;
  } catch (error) {
    console.error(`[SMTP] Failed to send invitation email to ${toEmail}:`, error);
    return false;
  }
};

/**
 * Sende Follow-up E-Mail an Kunden
 */
export const sendFollowUpEmailViaSMTP = async (
  toEmail: string,
  customerName: string,
  requestNumber: string
) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.error("[SMTP] No transporter configured. Cannot send follow-up email.");
    return false;
  }

  const fromEmail = process.env.SMTP_FROM_EMAIL || COMPANY_CONFIG.contact.email;

  const htmlContent = `
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #4CAF50;">Hallo ${customerName},</h2>
          
          <p>wir hoffen, dass Sie unser Angebot (Anfrage #${requestNumber}) erhalten haben.</p>
          
          <p>Falls Sie noch Fragen haben oder weitere Informationen benötigen, zögern Sie nicht, uns zu kontaktieren.</p>
          
          <p style="margin-top: 30px;">
            <strong>Kontakt:</strong><br>
            Telefon: ${COMPANY_CONFIG.contact.phone}<br>
            WhatsApp: <a href="https://wa.me/${COMPANY_CONFIG.contact.phoneWhatsApp}">Nachricht senden</a>
          </p>
          
          <hr style="border: none; border-top: 1px solid #eee; margin-top: 40px;">
          <p style="font-size: 12px; color: #999;">
            ${COMPANY_CONFIG.fullName}<br>
            ${COMPANY_CONFIG.location.street}<br>
            ${COMPANY_CONFIG.location.postalCode} ${COMPANY_CONFIG.location.city}
          </p>
        </div>
      </body>
    </html>
  `;

  try {
    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject: `Nachverfolgung: Angebot #${requestNumber}`,
      html: htmlContent,
      text: `Hallo ${customerName},\n\nwir hoffen, dass Sie unser Angebot (Anfrage #${requestNumber}) erhalten haben.\n\nKontakt:\nTelefon: ${COMPANY_CONFIG.contact.phone}`,
    });

    console.log(`[SMTP] Follow-up email sent to ${toEmail}`);
    return true;
  } catch (error) {
    console.error(`[SMTP] Failed to send follow-up email to ${toEmail}:`, error);
    return false;
  }
};

/**
 * Sende Bewertungsanfrage E-Mail
 */
export const sendReviewRequestEmailViaSMTP = async (
  toEmail: string,
  customerName: string,
  requestNumber: string
) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.error("[SMTP] No transporter configured. Cannot send review request email.");
    return false;
  }

  const fromEmail = process.env.SMTP_FROM_EMAIL || COMPANY_CONFIG.contact.email;

  const htmlContent = `
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #4CAF50;">Vielen Dank, ${customerName}!</h2>
          
          <p>Wir freuen uns, dass wir Ihnen helfen konnten.</p>
          
          <p>Würden Sie uns mit einer kurzen Bewertung unterstützen? Ihre Meinung ist uns sehr wichtig!</p>
          
          <p style="margin-top: 30px;">
            <a href="https://www.google.com/maps/search/${encodeURIComponent(COMPANY_CONFIG.fullName)}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
              Bewertung schreiben
            </a>
          </p>
          
          <hr style="border: none; border-top: 1px solid #eee; margin-top: 40px;">
          <p style="font-size: 12px; color: #999;">
            ${COMPANY_CONFIG.fullName}<br>
            ${COMPANY_CONFIG.contact.phone}
          </p>
        </div>
      </body>
    </html>
  `;

  try {
    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject: `Bewertung: ${COMPANY_CONFIG.name}`,
      html: htmlContent,
      text: `Vielen Dank, ${customerName}!\n\nWürden Sie uns mit einer kurzen Bewertung unterstützen?\n\nKontakt:\nTelefon: ${COMPANY_CONFIG.contact.phone}`,
    });

    console.log(`[SMTP] Review request email sent to ${toEmail}`);
    return true;
  } catch (error) {
    console.error(`[SMTP] Failed to send review request email to ${toEmail}:`, error);
    return false;
  }
};

/**
 * Teste SMTP-Verbindung
 */
export const testSmtpConnection = async (): Promise<{ success: boolean; error?: string }> => {
  if (!isSmtpConfigured()) {
    return { success: false, error: "SMTP nicht konfiguriert" };
  }

  const transporter = createTransporter();
  if (!transporter) {
    return { success: false, error: "Transporter konnte nicht erstellt werden" };
  }

  try {
    await transporter.verify();
    return { success: true };
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Unbekannter Fehler" 
    };
  }
};

/**
 * Sende allgemeine E-Mail über SMTP
 */
export const sendEmailViaSMTP = async (
  toEmail: string,
  subject: string,
  htmlContent: string,
  textContent?: string
): Promise<boolean> => {
  const transporter = createTransporter();

  if (!transporter) {
    console.error("[SMTP] No transporter configured. Cannot send email.");
    return false;
  }

  const fromEmail = process.env.SMTP_FROM_EMAIL || COMPANY_CONFIG.contact.email;

  try {
    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject,
      html: htmlContent,
      text: textContent || htmlContent.replace(/<[^>]*>/g, ""),
    });

    console.log(`[SMTP] Email sent to ${toEmail}`);
    return true;
  } catch (error) {
    console.error(`[SMTP] Failed to send email to ${toEmail}:`, error);
    return false;
  }
};
