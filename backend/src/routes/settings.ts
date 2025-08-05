import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { 
  getSettings, 
  getSetting, 
  updateSetting, 
  deleteSetting, 
  testOpenAIConfig 
} from '../controllers/settingsController';

const router = express.Router();

// Buscar todas as configurações
router.get('/', getSettings);

// Buscar configuração específica
router.get('/:key', getSetting);

// Criar ou atualizar configuração
router.post('/', updateSetting);

// Deletar configuração
router.delete('/:key', deleteSetting);

// Testar configuração da API do OpenAI
router.post('/test-openai', testOpenAIConfig);

export default router; 