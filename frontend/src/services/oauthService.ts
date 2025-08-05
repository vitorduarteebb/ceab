import { apiService } from './api';

export interface SocialConnection {
  platform: string;
  isConnected: boolean;
  userInfo?: any;
  expiresAt?: string;
}

export const oauthService = {
  // Iniciar autenticação do Facebook
  async initiateFacebookAuth(): Promise<string> {
    const response = await fetch('/api/auth/facebook');
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erro ao obter URL de autenticação: ${errorText}`);
    }
    const data = await response.json();
    if (!data.url) {
      throw new Error('Backend não retornou a URL de autenticação');
    }
    return data.url;
  },

  // Iniciar autenticação do Instagram
  async initiateInstagramAuth(): Promise<string> {
    const response = await fetch('/api/auth/instagram');
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erro ao obter URL de autenticação: ${errorText}`);
    }
    const data = await response.json();
    if (!data.url) {
      throw new Error('Backend não retornou a URL de autenticação');
    }
    return data.url;
  },

  // Desconectar conta social
  async disconnectSocialAccount(platform: string): Promise<void> {
    await apiService.post(`/oauth/disconnect/${platform}`);
  },

  // Verificar status das conexões
  async getSocialConnections(): Promise<SocialConnection[]> {
    const response = await apiService.get<{ data: SocialConnection[] }>('/oauth/connections');
    return response.data?.data || [];
  }
}; 