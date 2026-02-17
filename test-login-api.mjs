import fetch from "node-fetch";

const API_URL = "http://localhost:3000/api/trpc/passwordAuth.login";

const testData = {
  email: "j.company.service24@gmail.com",
  password: "JCompany2026Garten!",
};

try {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      json: testData,
    }),
  });

  const result = await response.json();
  console.log("Response Status:", response.status);
  console.log("Response:", JSON.stringify(result, null, 2));
} catch (error) {
  console.error("Error:", error.message);
}
