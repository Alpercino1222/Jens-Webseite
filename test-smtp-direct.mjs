import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'j.company.service24@gmail.com',
    pass: 'neawqdbqlfaowpcx',
  },
});

console.log('Testing SMTP connection...');

try {
  const result = await transporter.sendMail({
    from: 'j.company.service24@gmail.com',
    to: 'j.company.service24@gmail.com',
    subject: 'Test Email from Quote Router',
    html: '<html><body><h2>Test Email</h2><p>Dies ist eine Test-Email vom Quote Router.</p></body></html>',
    text: 'Test Email'
  });
  
  console.log('✅ Email sent successfully!');
  console.log('Message ID:', result.messageId);
} catch (error) {
  console.error('❌ Error sending email:');
  console.error('Code:', error.code);
  console.error('Message:', error.message);
  console.error('Response:', error.response);
}

process.exit(0);
