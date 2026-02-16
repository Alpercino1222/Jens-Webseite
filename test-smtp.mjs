import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: "j.company.service24@gmail.com",
    pass: "bioucrfdcldpsodw",
  },
});

async function testEmail() {
  try {
    console.log("Testing SMTP connection...");
    
    const info = await transporter.sendMail({
      from: "j.company.service24@gmail.com",
      to: "j.company.service24@gmail.com",
      subject: "Test Email - J.Company",
      text: "Dies ist eine Test-Email von der J.Company Website.",
      html: "<h1>Test Email</h1><p>Dies ist eine Test-Email von der J.Company Website.</p>",
    });

    console.log("✅ Email sent successfully!");
    console.log("Message ID:", info.messageId);
    console.log("Response:", info.response);
  } catch (error) {
    console.error("❌ Error sending email:", error.message);
    if (error.code) console.error("Error code:", error.code);
    if (error.response) console.error("SMTP response:", error.response);
  }
  
  process.exit(0);
}

testEmail();
