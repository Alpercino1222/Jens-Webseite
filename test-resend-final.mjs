import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

async function testResend() {
  try {
    const response = await resend.emails.send({
      from: "J.Company <noreply@j-company-saarland.de>",
      to: "j.company.service24@gmail.com",
      subject: "Test Email from Resend - Domain Verified",
      html: "<p>This is a test email from Resend with verified domain.</p>",
    });

    if (response.error) {
      console.log("❌ Error:", response.error);
      return false;
    }

    console.log("✅ Email sent successfully!");
    console.log("Email ID:", response.data?.id);
    return true;
  } catch (error) {
    console.log("❌ Exception:", error.message);
    return false;
  }
}

testResend();
