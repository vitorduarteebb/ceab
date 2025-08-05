import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../types';
import { createAuditLog } from '../utils/audit';

// Obter todas as transações
export const getTransactions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 50, type, category, startDate, endDate } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (type) {
      whereClause += ` AND type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    if (category) {
      whereClause += ` AND category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (startDate) {
      whereClause += ` AND date >= $${paramIndex}`;
      params.push(new Date(startDate as string));
      paramIndex++;
    }

    if (endDate) {
      whereClause += ` AND date <= $${paramIndex}`;
      params.push(new Date(endDate as string));
      paramIndex++;
    }

    const result = await pool.query(
      `SELECT id, type, amount, description, category, date, created_at, updated_at
       FROM financial_transactions 
       ${whereClause}
       ORDER BY date DESC, created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Erro ao buscar transações:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Criar nova transação
export const createTransaction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, amount, description, category, date } = req.body;

    if (!type || !amount || !description || !category || !date) {
      res.status(400).json({ success: false, error: 'Todos os campos são obrigatórios' });
      return;
    }

    if (amount <= 0) {
      res.status(400).json({ success: false, error: 'Valor deve ser maior que zero' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO financial_transactions 
       (type, amount, description, category, date, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [type, amount, description, category, new Date(date), req.user?.id]
    );

    const newTransaction = result.rows[0];

    // Log de auditoria
    await createAuditLog(req, 'CREATE_TRANSACTION', 'financial_transactions', newTransaction.id, null, newTransaction);

    res.status(201).json({ success: true, data: newTransaction });
  } catch (error) {
    console.error('Erro ao criar transação:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Atualizar transação
export const updateTransaction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { type, amount, description, category, date } = req.body;

    if (!type || !amount || !description || !category || !date) {
      res.status(400).json({ success: false, error: 'Todos os campos são obrigatórios' });
      return;
    }

    if (amount <= 0) {
      res.status(400).json({ success: false, error: 'Valor deve ser maior que zero' });
      return;
    }

    const result = await pool.query(
      `UPDATE financial_transactions 
       SET type = $1, amount = $2, description = $3, category = $4, date = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [type, amount, description, category, new Date(date), id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Transação não encontrada' });
      return;
    }

    const updatedTransaction = result.rows[0];

    // Log de auditoria
    await createAuditLog(req, 'UPDATE_TRANSACTION', 'financial_transactions', id, null, updatedTransaction);

    res.json({ success: true, data: updatedTransaction });
  } catch (error) {
    console.error('Erro ao atualizar transação:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Deletar transação
export const deleteTransaction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM financial_transactions WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Transação não encontrada' });
      return;
    }

    // Log de auditoria
    await createAuditLog(req, 'DELETE_TRANSACTION', 'financial_transactions', id);

    res.json({ success: true, message: 'Transação deletada com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar transação:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Obter relatório financeiro
export const getReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { startDate, endDate } = req.query;

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (startDate) {
      whereClause += ` AND date >= $${paramIndex}`;
      params.push(new Date(startDate as string));
      paramIndex++;
    }

    if (endDate) {
      whereClause += ` AND date <= $${paramIndex}`;
      params.push(new Date(endDate as string));
      paramIndex++;
    }

    const result = await pool.query(
      `SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses,
        SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as balance
       FROM financial_transactions 
       ${whereClause}`,
      params
    );

    const report = result.rows[0];

    // Buscar transações para o período
    const transactionsResult = await pool.query(
      `SELECT id, type, amount, description, category, date, created_at
       FROM financial_transactions 
       ${whereClause}
       ORDER BY date DESC`,
      params
    );

    const reportData = {
      totalIncome: parseFloat(report.total_income) || 0,
      totalExpenses: parseFloat(report.total_expenses) || 0,
      balance: parseFloat(report.balance) || 0,
      transactions: transactionsResult.rows
    };

    res.json({ success: true, data: reportData });
  } catch (error) {
    console.error('Erro ao gerar relatório:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Obter estatísticas por categoria
export const getCategoryStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { startDate, endDate } = req.query;

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (startDate) {
      whereClause += ` AND date >= $${paramIndex}`;
      params.push(new Date(startDate as string));
      paramIndex++;
    }

    if (endDate) {
      whereClause += ` AND date <= $${paramIndex}`;
      params.push(new Date(endDate as string));
      paramIndex++;
    }

    const result = await pool.query(
      `SELECT 
        category,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expenses,
        COUNT(*) as transaction_count
       FROM financial_transactions 
       ${whereClause}
       GROUP BY category
       ORDER BY (SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) - SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END)) DESC`,
      params
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Erro ao buscar estatísticas por categoria:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Obter estatísticas mensais
export const getMonthlyStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { year } = req.query;
    const currentYear = year || new Date().getFullYear();

    const result = await pool.query(
      `SELECT 
        EXTRACT(MONTH FROM date) as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expenses,
        SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as balance
       FROM financial_transactions 
       WHERE EXTRACT(YEAR FROM date) = $1
       GROUP BY EXTRACT(MONTH FROM date)
       ORDER BY month`,
      [currentYear]
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Erro ao buscar estatísticas mensais:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Obter categorias disponíveis
export const getCategories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT DISTINCT category FROM financial_transactions ORDER BY category'
    );

    const categories = result.rows.map(row => row.category);

    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Obter usuários (apenas para admin)
export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ success: false, error: 'Acesso negado' });
      return;
    }

    const result = await pool.query(
      'SELECT id, name, email, role, is_active, created_at FROM users ORDER BY name'
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
}; 