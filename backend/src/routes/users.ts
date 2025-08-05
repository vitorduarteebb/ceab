import express from 'express';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateUserRole,
  changeUserPassword,
  getUserStats
} from '../controllers/userController';
import { requireRole } from '../middleware/auth';

const router = express.Router();

// Rotas para gerenciamento de usuários (apenas admin)
router.get('/', requireRole(['admin']), getUsers);
router.get('/stats', requireRole(['admin']), getUserStats);
router.get('/:id', requireRole(['admin']), getUserById);
router.post('/', requireRole(['admin']), createUser);
router.put('/:id', requireRole(['admin']), updateUser);
router.delete('/:id', requireRole(['admin']), deleteUser);

// Rotas para gerenciamento de permissões
router.put('/:id/role', requireRole(['admin']), updateUserRole);
router.put('/:id/password', requireRole(['admin']), changeUserPassword);

export default router; 