import { drizzle } from "drizzle-orm/mysql2/http";
import { users } from "./drizzle/schema.ts";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";

const db = drizzle(process.env.DATABASE_URL, {
  logger: false,
});

async function updatePasswords() {
  const passwords = {
    "j.company.service24@gmail.com": "x^wb3xRn!p%RtHrxQ*",
    "Alper.koc1987@gmail.com": "4mU%Ag2Szbh4LqCU^o",
  };

  for (const [email, password] of Object.entries(passwords)) {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    await db
      .update(users)
      .set({ passwordHash: hashedPassword })
      .where(eq(users.email, email));
    
    console.log(`✅ Updated password for ${email}`);
  }
}

updatePasswords().catch(console.error);
