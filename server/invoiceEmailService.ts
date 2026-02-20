import { sendEmail } from "./emailService";
import { notifyOwner } from "./_core/notification";
import { INVOICE_CONFIG } from "../shared/invoiceConfig";

interface InvoiceEmailData {
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  total: number;
  dueDate: Date;
}

/**
 * Sende Rechnung per E-Mail an Kunden
 */
export async function sendInvoiceEmail(data: InvoiceEmailData): Promise<boolean> {
  try {
    const dueDateFormatted = data.dueDate.toLocaleDateString("de-DE");
    const totalFormatted = data.total.toLocaleString("de-DE", {
      style: "currency",
      currency: "EUR",
    });

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #2d5016; color: white; padding: 20px; border-radius: 5px; }
    .content { margin: 20px 0; }
    .footer { background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin-top: 20px; }
    .button { background-color: #2d5016; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${INVOICE_CONFIG.company.fullName}</h1>
      <p>Ihre Rechnung ist bereit</p>
    </div>

    <div class="content">
      <p>Lieber ${data.customerName},</p>
      <p>anbei erhalten Sie Ihre Rechnung ${data.invoiceNumber}.</p>
      
      <table style="width: 100%; margin: 20px 0;">
        <tr>
          <td><strong>Rechnungsnummer:</strong></td>
          <td>${data.invoiceNumber}</td>
        </tr>
        <tr>
          <td><strong>Gesamtbetrag:</strong></td>
          <td>${totalFormatted}</td>
        </tr>
        <tr>
          <td><strong>Fällig am:</strong></td>
          <td>${dueDateFormatted}</td>
        </tr>
      </table>

      <p>Bitte überweisen Sie den Gesamtbetrag bis zum Fälligkeitsdatum auf unser Konto.</p>
    </div>

    <div class="footer">
      <h3>${INVOICE_CONFIG.company.fullName}</h3>
      <p>${INVOICE_CONFIG.company.address.street}, ${INVOICE_CONFIG.company.address.postalCode} ${INVOICE_CONFIG.company.address.city}</p>
      <p>Telefon: ${INVOICE_CONFIG.company.contact.phone}</p>
      <p>E-Mail: ${INVOICE_CONFIG.company.contact.email}</p>
    </div>
  </div>
</body>
</html>
    `;

    // Try to send email directly
    const success = await sendEmail(
      data.customerEmail,
      `Rechnung ${data.invoiceNumber} von ${INVOICE_CONFIG.company.fullName}`,
      html
    );

    // If direct email fails, send notification to owner
    if (!success) {
      console.log('[InvoiceEmail] Direct email failed, sending notification to owner instead');
      const notificationSent = await notifyOwner({
        title: `Rechnung ${data.invoiceNumber} für ${data.customerName}`,
        content: `
RECHNUNG VERSANDBEREIT
======================

Bitte sende diese Rechnung manuell an den Kunden:

Kunde: ${data.customerName}
E-Mail: ${data.customerEmail}
Rechnungsnummer: ${data.invoiceNumber}
Betrag: ${totalFormatted}
Fällig am: ${dueDateFormatted}

---

Du kannst die Rechnung im Dashboard ansehen und als PDF herunterladen.
        `.trim()
      });
      return notificationSent;
    }

    return success;
  } catch (error) {
    console.error("Fehler beim Versand der Rechnungs-E-Mail:", error);
    return false;
  }
}

/**
 * Sende Zahlungserinnerung an Kunden
 */
export async function sendPaymentReminderEmail(data: InvoiceEmailData): Promise<boolean> {
  try {
    const dueDateFormatted = data.dueDate.toLocaleDateString("de-DE");
    const totalFormatted = data.total.toLocaleString("de-DE", {
      style: "currency",
      currency: "EUR",
    });

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #d4a574; color: white; padding: 20px; border-radius: 5px; }
    .content { margin: 20px 0; }
    .footer { background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Zahlungserinnerung</h1>
      <p>Rechnung ${data.invoiceNumber}</p>
    </div>

    <div class="content">
      <p>Lieber ${data.customerName},</p>
      <p>wir möchten Sie höflich daran erinnern, dass Ihre Rechnung noch ausstehend ist.</p>
      
      <table style="width: 100%; margin: 20px 0;">
        <tr>
          <td><strong>Rechnungsnummer:</strong></td>
          <td>${data.invoiceNumber}</td>
        </tr>
        <tr>
          <td><strong>Gesamtbetrag:</strong></td>
          <td>${totalFormatted}</td>
        </tr>
        <tr>
          <td><strong>Fällig am:</strong></td>
          <td>${dueDateFormatted}</td>
        </tr>
      </table>

      <p>Bitte überweisen Sie den ausstehenden Betrag so bald wie möglich.</p>
    </div>

    <div class="footer">
      <h3>${INVOICE_CONFIG.company.fullName}</h3>
      <p>${INVOICE_CONFIG.company.address.street}, ${INVOICE_CONFIG.company.address.postalCode} ${INVOICE_CONFIG.company.address.city}</p>
      <p>Telefon: ${INVOICE_CONFIG.company.contact.phone}</p>
      <p>E-Mail: ${INVOICE_CONFIG.company.contact.email}</p>
    </div>
  </div>
</body>
</html>
    `;

    const success = await sendEmail(
      data.customerEmail,
      `Zahlungserinnerung: Rechnung ${data.invoiceNumber}`,
      html
    );

    return success;
  } catch (error) {
    console.error("Fehler beim Versand der Zahlungserinnerung:", error);
    return false;
  }
}
