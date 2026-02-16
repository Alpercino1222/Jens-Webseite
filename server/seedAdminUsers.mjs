import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

async function seedAdminUsers() {
  let connection;
  try {
    // Parse DATABASE_URL
    const url = new URL(DATABASE_URL);
    const config = {
      host: url.hostname,
      port: parseInt(url.port || "3306"),
      user: url.username,
      password: url.password,
      database: url.pathname.slice(1),
      ssl: {}, // Force SSL for TiDB
    };

    connection = await mysql.createConnection(config);

    // Admin 1: j.company.service24@gmail.com
    const admin1Email = "j.company.service24@gmail.com";
    const admin1Password = "j.J221186jeje";
    const admin1Hash = await bcrypt.hash(admin1Password, 10);

    // Admin 2: Alper.koc1987@gmail.com
    const admin2Email = "Alper.koc1987@gmail.com";
    const admin2Password = "Leyla2019#";
    const admin2Hash = await bcrypt.hash(admin2Password, 10);

    // Insert admin users
    const [result] = await connection.execute(`
      INSERT IGNORE INTO users (email, name, passwordHash, role, loginMethod, invitationStatus, createdAt, updatedAt, lastSignedIn)
      VALUES 
        (?, ?, ?, 'admin', 'password', 'accepted', NOW(), NOW(), NOW()),
        (?, ?, ?, 'admin', 'password', 'accepted', NOW(), NOW(), NOW())
    `, [admin1Email, "J.Company Admin", admin1Hash, admin2Email, "Alper Koc", admin2Hash]);

    console.log("✅ Admin users created successfully!");
    console.log("Affected rows:", result.affectedRows);

    await connection.end();
    console.log("✅ Database seeding complete!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedAdminUsers();
