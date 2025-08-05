import { Router } from 'express';
import { getAuditLogs } from '../utils/audit';
import { authenticateToken, requireRole } from '../middleware/auth';
import { Request, Response } from 'express';

const router = Router();

// Todas as rotas de auditoria requerem autenticação e permissão de admin
router.use(authenticateToken);
router.use(requireRole(['admin']));

// Rota para buscar logs de auditoria
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { page, limit, userId, action, tableName, startDate, endDate } = req.query;

    const filters = {
      userId: userId ? parseInt(userId as string) : undefined,
      action: action as string,
      tableName: tableName as string,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined
    };

    const result = await getAuditLogs(
      parseInt(page as string) || 1,
      parseInt(limit as string) || 50,
      filters
    );

    res.json(result);
  } catch (error) {
    console.error('Erro ao buscar logs de auditoria:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router; 