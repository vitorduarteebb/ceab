import { apiService } from './api';
import { User, LoginCredentials } from '../types';

interface LoginResponse {
  user: User;
  token: string;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await apiService.post<{data: LoginResponse}>('/auth/login', credentials);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Erro ao fazer login');
    }
    return response.data as unknown as LoginResponse;
  }

  async validateToken(): Promise<User> {
    const response = await apiService.get<{data: User}>('/auth/me');
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Token inválido');
    }
    return response.data as unknown as User;
  }

  async logout(): Promise<void> {
    try {
      await apiService.post('/auth/logout');
    } catch (error) {
      // Ignora erros no logout
    }
  }
}

export const authService = new AuthService(); 