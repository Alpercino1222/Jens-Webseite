import { Resend } from 'resend';

const resend = new Resend('re_8Yyao7gw_CUc3RiLtU6fYxcVnNdEpN2qr');

console.log('Testing Resend connection...');

try {
  const response = await resend.emails.send({
    from: 'J.Company <noreply@resend.dev>',
    to: 'j.company.service24@gmail.com',
    subject: 'Test Email from Resend',
    html: '<html><body><h2>Test Email</h2><p>Dies ist eine Test-Email von Resend.</p></body></html>',
    text: 'Test Email'
  });

  if (response.error) {
    console.error('❌ Error:', response.error);
  } else {
    console.log('✅ Email sent successfully!');
    console.log('Message ID:', response.data?.id);
  }
} catch (error) {
  console.error('❌ Error:', error.message);
}

process.exit(0);
