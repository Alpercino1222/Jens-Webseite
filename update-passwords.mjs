import { createConnection } from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const password = 'JCompany2026Garten';
const emails = ['j.company.service24@gmail.com', 'Alper.koc1987@gmail.com'];

const connection = await createConnection({
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
});

const hash = await bcrypt.hash(password, 10);

for (const email of emails) {
  // Check if user exists
  const [users] = await connection.execute(
    'SELECT id FROM users WHERE email = ?',
    [email]
  );
  
  if (users.length > 0) {
    // Update existing user
    await connection.execute(
      'UPDATE users SET passwordHash = ?, loginMethod = ? WHERE email = ?',
      [hash, 'password', email]
    );
    console.log(`✅ Passwort aktualisiert für: ${email}`);
  } else {
    // Create new user
    await connection.execute(
      'INSERT INTO users (email, name, passwordHash, role, loginMethod, invitationStatus, createdAt, updatedAt, lastSignedIn) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW(), NOW())',
      [email, email.split('@')[0], hash, 'admin', 'password', 'accepted']
    );
    console.log(`✅ Neuer Admin-Account erstellt: ${email}`);
  }
}

console.log('\n✅ Alle Passwörter wurden aktualisiert!');
console.log(`Passwort: ${password}`);

await connection.end();
