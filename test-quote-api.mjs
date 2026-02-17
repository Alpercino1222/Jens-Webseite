import fetch from "node-fetch";

const API_URL = "http://localhost:3000/api/trpc/quote.submit";

const testData = {
  services: ["gartenpflege"],
  clientType: "privat",
  gardenSize: "klein",
  specificServices: ["rasenmähen"],
  frequency: "einmalig",
  location: {
    postalCode: "66123",
    city: "Saarbrücken",
  },
  timeframe: "flexibel",
  contact: {
    name: "Test User",
    email: "test@example.com",
    phone: "+49 123 456789",
  },
  privacyAccepted: true,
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
  console.log("Response:", JSON.stringify(result, null, 2));
} catch (error) {
  console.error("Error:", error.message);
}
