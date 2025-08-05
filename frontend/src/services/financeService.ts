import { apiService } from './api';
import { FinancialTransaction, FinancialReport } from '../types';

class FinanceService {
  async getTransactions(): Promise<FinancialTransaction[]> {
    const response = await apiService.get<FinancialTransaction[]>('/finance/transactions');
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao buscar transações');
    }
    return response.data;
  }

  async createTransaction(transaction: Omit<FinancialTransaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<FinancialTransaction> {
    const response = await apiService.post<FinancialTransaction>('/finance/transactions', transaction);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao criar transação');
    }
    return response.data;
  }

  async updateTransaction(id: string, transaction: Partial<FinancialTransaction>): Promise<FinancialTransaction> {
    const response = await apiService.put<FinancialTransaction>(`/finance/transactions/${id}`, transaction);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao atualizar transação');
    }
    return response.data;
  }

  async deleteTransaction(id: string): Promise<void> {
    const response = await apiService.delete(`/finance/transactions/${id}`);
    if (!response.success) {
      throw new Error(response.error || 'Erro ao deletar transação');
    }
  }

  async getReport(startDate?: Date, endDate?: Date): Promise<FinancialReport> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate.toISOString());
    if (endDate) params.append('endDate', endDate.toISOString());
    
    const response = await apiService.get<FinancialReport>(`/finance/report?${params.toString()}`);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao buscar relatório');
    }
    return response.data;
  }

  async getUsers(): Promise<any[]> {
    const response = await apiService.get<any[]>('/finance/users');
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao buscar usuários');
    }
    return response.data;
  }
}

export const financeService = new FinanceService(); 