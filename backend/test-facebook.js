const fetch = require('node-fetch');

async function testFacebookAPI() {
  try {
    console.log('🧪 Testando API do Facebook...');
    
    // Testar se conseguimos acessar a API do Facebook
    const response = await fetch('https://graph.facebook.com/v18.0/me', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Status:', response.status);
    console.log('Headers:', response.headers);
    
    const data = await response.text();
    console.log('Response:', data);
    
  } catch (error) {
    console.error('❌ Erro ao testar Facebook API:', error.message);
  }
}

testFacebookAPI(); 