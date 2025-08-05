const fetch = require('node-fetch');

async function testOAuth() {
  try {
    console.log('🧪 Testando OAuth localmente...');
    
    // Testar se o servidor está rodando
    const healthResponse = await fetch('http://localhost:3001/health');
    console.log('Health check status:', healthResponse.status);
    
    // Testar a rota de OAuth do Facebook
    const oauthResponse = await fetch('http://localhost:3001/api/oauth/facebook/connect', {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json'
      }
    });
    
    console.log('OAuth status:', oauthResponse.status);
    
    if (oauthResponse.ok) {
      const data = await oauthResponse.json();
      console.log('OAuth response:', data);
      
      if (data.authUrl) {
        console.log('✅ URL de autenticação gerada:', data.authUrl);
        console.log('🌐 Abra esta URL no navegador para testar o login do Facebook');
      }
    } else {
      const errorData = await oauthResponse.text();
      console.log('❌ Erro OAuth:', errorData);
    }
    
  } catch (error) {
    console.error('❌ Erro ao testar OAuth:', error.message);
  }
}

testOAuth(); 