import { createConnection } from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const password = 'JCompany2026Garten!';
const hash = await bcrypt.hash(password, 10);

const connection = await createConnection({
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
});

// Delete existing admin user
await connection.execute(
  'DELETE FROM users WHERE email = ?',
  ['j.company.service24@gmail.com']
);

// Insert new admin user
await connection.execute(
  'INSERT INTO users (email, name, passwordHash, role, loginMethod, invitationStatus, createdAt, updatedAt, lastSignedIn) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW(), NOW())',
  ['j.company.service24@gmail.com', 'Admin', hash, 'admin', 'password', 'accepted']
);

console.log('Admin user created successfully');
console.log('Email: j.company.service24@gmail.com');
console.log('Password: JCompany2026Garten!');
console.log('Hash:', hash);

await connection.end();
