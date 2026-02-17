import bcrypt from "bcryptjs";

const password = "JCompany2026Garten!";
const hash = await bcrypt.hash(password, 10);
console.log("Password hash:", hash);
