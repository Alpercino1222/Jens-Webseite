import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

describe("Admin Authentication and Email Configuration", () => {
  let connection: mysql.Connection;

  beforeAll(async () => {
    const DATABASE_URL = process.env.DATABASE_URL;
    if (!DATABASE_URL) {
      throw new Error("DATABASE_URL not set");
    }

    const url = new URL(DATABASE_URL);
    const config = {
      host: url.hostname,
      port: parseInt(url.port || "3306"),
      user: url.username,
      password: url.password,
      database: url.pathname.slice(1),
      ssl: {},
    };

    connection = await mysql.createConnection(config);
  });

  afterAll(async () => {
    if (connection) {
      await connection.end();
    }
  });

  it("should have admin users created in database", async () => {
    const [rows] = await connection.execute(
      "SELECT email, role FROM users WHERE role = 'admin' ORDER BY email"
    );
    
    const adminUsers = rows as any[];
    expect(adminUsers.length).toBeGreaterThanOrEqual(2);
    
    const emails = adminUsers.map((u) => u.email);
    expect(emails).toContain("j.company.service24@gmail.com");
    expect(emails).toContain("Alper.koc1987@gmail.com");
  });

  it("should have admin users with password hashes", async () => {
    const [rows] = await connection.execute(
      "SELECT email, passwordHash FROM users WHERE email IN (?, ?)",
      ["j.company.service24@gmail.com", "Alper.koc1987@gmail.com"]
    );
    
    const users = rows as any[];
    expect(users.length).toBe(2);
    
    users.forEach((user) => {
      expect(user.passwordHash).toBeDefined();
      expect(user.passwordHash.length).toBeGreaterThan(0);
      // bcrypt hashes start with $2a$, $2b$, or $2y$
      expect(user.passwordHash).toMatch(/^\$2[aby]\$/);
    });
  });

  it("should have SMTP_HOST environment variable set", () => {
    expect(process.env.SMTP_HOST).toBe("smtp.gmail.com");
  });

  it("should have SMTP_PORT environment variable set", () => {
    expect(process.env.SMTP_PORT).toBe("587");
  });

  it("should have SMTP_USER environment variable set", () => {
    expect(process.env.SMTP_USER).toBe("j.company.service24@gmail.com");
  });

  it("should have SMTP_PASSWORD environment variable set", () => {
    expect(process.env.SMTP_PASSWORD).toBeDefined();
    expect(process.env.SMTP_PASSWORD?.length).toBeGreaterThan(0);
  });

  it("should have SMTP_FROM_EMAIL environment variable set", () => {
    expect(process.env.SMTP_FROM_EMAIL).toBe("j.company.service24@gmail.com");
  });

  it("should have ADMIN_EMAIL environment variable set", () => {
    expect(process.env.ADMIN_EMAIL).toBe("j.company.service24@gmail.com");
  });

  it("should verify password hash for admin user 1", async () => {
    const [rows] = await connection.execute(
      "SELECT passwordHash FROM users WHERE email = ?",
      ["j.company.service24@gmail.com"]
    );
    
    const user = (rows as any[])[0];
    expect(user).toBeDefined();
    
    // Verify the password matches
    const passwordValid = await bcrypt.compare(
      "j.J221186jeje",
      user.passwordHash
    );
    expect(passwordValid).toBe(true);
  });

  it("should verify password hash for admin user 2", async () => {
    const [rows] = await connection.execute(
      "SELECT passwordHash FROM users WHERE email = ?",
      ["Alper.koc1987@gmail.com"]
    );
    
    const user = (rows as any[])[0];
    expect(user).toBeDefined();
    
    // Verify the password matches
    const passwordValid = await bcrypt.compare(
      "Leyla2019#",
      user.passwordHash
    );
    expect(passwordValid).toBe(true);
  });
});
