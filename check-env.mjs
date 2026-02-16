import { ENV } from './server/_core/env.ts';

console.log('=== Environment Variables ===');
console.log('ADMIN_EMAIL:', process.env.ADMIN_EMAIL || 'NOT SET');
console.log('SMTP_HOST:', process.env.SMTP_HOST || 'NOT SET');
console.log('SMTP_USER:', process.env.SMTP_USER || 'NOT SET');
console.log('SMTP_FROM_EMAIL:', process.env.SMTP_FROM_EMAIL || 'NOT SET');
console.log('');
console.log('=== ENV Object ===');
console.log('adminEmail:', ENV.adminEmail || 'NOT SET');
console.log('smtpHost:', ENV.smtpHost || 'NOT SET');
console.log('smtpUser:', ENV.smtpUser || 'NOT SET');
console.log('smtpFromEmail:', ENV.smtpFromEmail || 'NOT SET');
