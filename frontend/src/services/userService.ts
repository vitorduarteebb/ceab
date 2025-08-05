import { apiService } from './api';
import { User } from '../types';

interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'marketing' | 'finance';
}

class UserService {
  async createUser(userData: CreateUserData): Promise<User> {
    const response = await apiService.post<{data: User}>('/auth/register', userData);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Erro ao criar usuário');
    }
    return response.data as unknown as User;
  }

  async getUsers(): Promise<User[]> {
    const response = await apiService.get<{data: User[]}>('/users');
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Erro ao buscar usuários');
    }
    return response.data as unknown as User[];
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    const response = await apiService.put<{data: User}>(`/users/${id}`, userData);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Erro ao atualizar usuário');
    }
    return response.data as unknown as User;
  }

  async deleteUser(id: number): Promise<void> {
    const response = await apiService.delete(`/users/${id}`);
    if (!response.success) {
      throw new Error(response.message || 'Erro ao deletar usuário');
    }
  }
}

export const userService = new UserService(); 