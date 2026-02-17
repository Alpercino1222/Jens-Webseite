import { drizzle } from "drizzle-orm/mysql2/http";
import { users } from "./drizzle/schema.ts";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";

const db = drizzle(process.env.DATABASE_URL, {
  logger: false,
});

async function updatePasswords() {
  const passwords = {
    "j.company.service24@gmail.com": "JCompany2026Garten!",
    "Alper.koc1987@gmail.com": "Saarland2026Service#",
  };

  for (const [email, password] of Object.entries(passwords)) {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    await db
      .update(users)
      .set({ passwordHash: hashedPassword })
      .where(eq(users.email, email));
    
    console.log(`✅ Updated password for ${email}`);
  }
  
  console.log("\n✅ All passwords updated successfully!");
}

updatePasswords().catch(console.error);
