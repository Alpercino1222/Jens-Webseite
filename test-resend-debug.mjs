import { Resend } from "resend";

const apiKey = "re_8Yyao7gw_CUc3RiLtU6fYxcVnNdEpN2qr";
const resend = new Resend(apiKey);

try {
  const response = await resend.emails.send({
    from: "J.Company <noreply@j-company-saarland.de>",
    to: "j.company.service24@gmail.com",
    subject: "Test Email",
    html: "<p>This is a test email</p>",
  });

  console.log("Response:", JSON.stringify(response, null, 2));
} catch (error) {
  console.error("Error:", error);
}
