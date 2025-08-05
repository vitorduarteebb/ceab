import express from 'express';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getReport,
  getCategoryStats,
  getMonthlyStats,
  getCategories,
  getUsers
} from '../controllers/financeController';
import { requireRole } from '../middleware/auth';

const router = express.Router();

// Rotas para transações financeiras
router.get('/transactions', getTransactions);
router.post('/transactions', requireRole(['admin', 'finance']), createTransaction);
router.put('/transactions/:id', requireRole(['admin', 'finance']), updateTransaction);
router.delete('/transactions/:id', requireRole(['admin']), deleteTransaction);

// Rotas para relatórios e estatísticas
router.get('/report', getReport);
router.get('/stats/categories', getCategoryStats);
router.get('/stats/monthly', getMonthlyStats);

// Rotas auxiliares
router.get('/categories', getCategories);
router.get('/users', requireRole(['admin']), getUsers);

export default router; 