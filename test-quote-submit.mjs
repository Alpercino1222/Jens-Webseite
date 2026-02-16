import fetch from 'node-fetch';

const API_URL = 'http://localhost:3000/api/trpc/quote.submit';

const testData = {
  services: ['gebaeudereinigung'],
  cleaningDetails: {
    objectType: 'privat',
    cleaningTypes: ['unterhaltsreinigung'],
    frequency: 'regelmaessig',
    sizeDescription: 'Kleine Wohnung, 50m²'
  },
  location: {
    postalCode: '66111',
    city: 'Saarbrücken',
    timeFrame: 'sofort'
  },
  contact: {
    name: 'Test Kunde',
    email: 'test@example.com',
    phone: '0123456789',
    additionalNotes: 'Dies ist eine Test-Anfrage vom System'
  }
};

async function submitQuote() {
  try {
    console.log('Submitting test quote...');
    console.log('Data:', JSON.stringify(testData, null, 2));
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        0: testData
      })
    });

    const result = await response.json();
    console.log('Response:', JSON.stringify(result, null, 2));
    
  } catch (error) {
    console.error('Error:', error);
  }
  
  process.exit(0);
}

submitQuote();
