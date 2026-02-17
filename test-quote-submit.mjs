import fetch from "node-fetch";

const API_URL = "http://localhost:3000/api/trpc/quote.submit";

const testData = {
  services: ["gartenpflege"],
  cleaningDetails: undefined,
  gardenDetails: {
    objectType: "privat",
    gardenSize: "klein",
    services: ["rasen_maehen"],
    frequency: "einmalig",
  },
  clearanceDetails: undefined,
  location: {
    postalCode: "66123",
    city: "Saarbrücken",
    timeFrame: "flexibel",
  },
  contact: {
    name: "Test Kunde",
    email: "test@example.com",
    phone: "+49 123 456789",
    additionalNotes: "Dies ist ein Test",
  },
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
