const bcrypt = require('bcryptjs');

async function generateHash() {
  const password = 'JCompany2026Garten!';
  const hash = await bcrypt.hash(password, 10);
  console.log('Hash:', hash);
}

generateHash();
