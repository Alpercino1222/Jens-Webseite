import { createConnection } from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const password = 'JCompany2026Garten!';
const email = 'j.company.service24@gmail.com';

// Connect to database
const connection = await createConnection({
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
});

// Check if user exists
const [users] = await connection.execute(
  'SELECT * FROM users WHERE email = ?',
  [email]
);

console.log('User found:', users.length > 0);
if (users.length > 0) {
  const user = users[0];
  console.log('User ID:', user.id);
  console.log('Password Hash:', user.passwordHash);
  
  // Test password
  const isValid = await bcrypt.compare(password, user.passwordHash);
  console.log('Password valid:', isValid);
  
  // Create JWT token
  const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-change-in-production';
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  
  console.log('JWT Token:', token);
  
  // Verify token
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('Token verified:', decoded);
  } catch (error) {
    console.log('Token verification failed:', error.message);
  }
}

await connection.end();
