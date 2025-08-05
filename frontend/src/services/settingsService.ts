import { apiService } from './api';
import { ApiResponse } from '../types';

export interface SystemSetting {
  id: number;
  key: string;
  value: string;
  description?: string;
  is_encrypted: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateSettingData {
  key: string;
  value: string;
  description?: string;
  isEncrypted?: boolean;
}

export const settingsService = {
  // Buscar todas as configurações
  async getSettings(): Promise<SystemSetting[]> {
    const response = await apiService.get<SystemSetting[]>('/settings');
    return response.data || [];
  },

  // Buscar configuração específica
  async getSetting(key: string): Promise<SystemSetting> {
    const response = await apiService.get<SystemSetting>(`/settings/${key}`);
    if (!response.data) {
      throw new Error('Configuração não encontrada');
    }
    return response.data;
  },

  // Criar ou atualizar configuração
  async updateSetting(data: CreateSettingData): Promise<SystemSetting> {
    const response = await apiService.post<SystemSetting>('/settings', data);
    if (!response.data) {
      throw new Error('Erro ao salvar configuração');
    }
    return response.data;
  },

  // Deletar configuração
  async deleteSetting(key: string): Promise<void> {
    await apiService.delete(`/settings/${key}`);
  },

  // Testar configuração da API do OpenAI
  async testOpenAIConfig(apiKey: string): Promise<{ success: boolean; message: string }> {
    const response = await apiService.post<{ success: boolean; message: string }>('/settings/test-openai', { apiKey });
    if (!response.data) {
      throw new Error('Erro ao testar configuração');
    }
    return response.data;
  }
}; 