import { Resend } from "resend";
import { COMPANY_CONFIG } from "../shared/siteConfig";

// Lazy-load Resend to ensure env vars are available
let resendInstance: Resend | null = null;

const getResendInstance = (): Resend => {
  if (!resendInstance) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }
    resendInstance = new Resend(apiKey);
  }
  return resendInstance;
};

/**
 * Send email via Resend
 */
export const sendEmailViaResend = async (
  toEmail: string,
  subject: string,
  htmlContent: string,
  textContent?: string
): Promise<boolean> => {
  if (!process.env.RESEND_API_KEY) {
    console.error("[Resend] API key not configured");
    return false;
  }

  const fromEmail = process.env.SMTP_FROM_EMAIL || COMPANY_CONFIG.contact.email;

  try {
    const resend = getResendInstance();
    const response = await resend.emails.send({
      from: `${COMPANY_CONFIG.name} <noreply@j-company-saarland.de>`,
      to: toEmail,
      subject,
      html: htmlContent,
      text: textContent || htmlContent.replace(/<[^>]*>/g, ""),
    });

    if (response.error) {
      console.error(`[Resend] Error sending email to ${toEmail}:`, JSON.stringify(response.error, null, 2));
      return false;
    }

    console.log(`[Resend] Email sent to ${toEmail}, ID: ${response.data?.id}`);
    return true;
  } catch (error) {
    console.error(`[Resend] Failed to send email to ${toEmail}:`, error);
    return false;
  }
};

/**
 * Test Resend connection
 */
export const testResendConnection = async (): Promise<{ success: boolean; error?: string }> => {
  if (!process.env.RESEND_API_KEY) {
    return { success: false, error: "Resend API key not configured" };
  }

  try {
    const resend = getResendInstance();
    const response = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: "delivered@resend.dev",
      subject: "Test",
      html: "<p>Test</p>",
    });

    if (response.error) {
      return { success: false, error: response.error.message };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};
