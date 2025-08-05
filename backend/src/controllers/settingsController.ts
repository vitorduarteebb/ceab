import { Request, Response } from 'express';
import crypto from 'crypto';
import { query, run } from '../database/connection';

// Verificar se estamos em modo de demonstração
const isDemoMode = () => {
  // Sempre usar SQLite agora
  return false;
};

// Função para criptografar valores
const encryptValue = (value: string): string => {
  const algorithm = 'aes-256-cbc';
  const key = crypto.scryptSync(process.env.JWT_SECRET || 'fallback', 'salt', 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(algorithm, key);
  let encrypted = cipher.update(value, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
};

// Função para descriptografar valores
const decryptValue = (encryptedValue: string): string => {
  try {
    const algorithm = 'aes-256-cbc';
    const key = crypto.scryptSync(process.env.JWT_SECRET || 'fallback', 'salt', 32);
    const parts = encryptedValue.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const decipher = crypto.createDecipher(algorithm, key);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    return encryptedValue;
  }
};

// Buscar todas as configurações
export const getSettings = async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await query('SELECT * FROM system_settings ORDER BY key');
    
    const settings = result.map(row => ({
      ...row,
      value: row.is_encrypted === 1 ? decryptValue(row.value) : row.value
    }));

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Erro ao buscar configurações:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Buscar configuração específica
export const getSetting = async (req: Request, res: Response): Promise<void> => {
  try {
    const { key } = req.params;

    const result = await query('SELECT * FROM system_settings WHERE key = ?', [key]);
    
    if (result.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Configuração não encontrada'
      });
      return;
    }

    const setting = result[0];
    setting.value = setting.is_encrypted === 1 ? decryptValue(setting.value) : setting.value;

    res.json({
      success: true,
      data: setting
    });
  } catch (error) {
    console.error('Erro ao buscar configuração:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Criar ou atualizar configuração
export const updateSetting = async (req: Request, res: Response): Promise<void> => {
  try {
    const { key, value, description, is_encrypted = false } = req.body;

    const encryptedValue = is_encrypted ? encryptValue(value) : value;

    const result = await run(`
      INSERT OR REPLACE INTO system_settings (key, value, description, is_encrypted, updated_at)
      VALUES (?, ?, ?, ?, datetime("now"))
    `, [key, encryptedValue, description, is_encrypted ? 1 : 0]);

    // Buscar a configuração atualizada
    const settingResult = await query('SELECT * FROM system_settings WHERE key = ?', [key]);
    const setting = settingResult[0];
    setting.value = setting.is_encrypted === 1 ? '***' : setting.value;

    res.json({
      success: true,
      message: 'Configuração atualizada com sucesso',
      data: setting
    });
  } catch (error) {
    console.error('Erro ao atualizar configuração:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Deletar configuração
export const deleteSetting = async (req: Request, res: Response): Promise<void> => {
  try {
    const { key } = req.params;

    const result = await run('DELETE FROM system_settings WHERE key = ?', [key]);

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        message: 'Configuração não encontrada'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Configuração deletada com sucesso'
    });
  } catch (error) {
    console.error('Erro ao deletar configuração:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Testar configuração da API do OpenAI
export const testOpenAIConfig = async (req: Request, res: Response): Promise<void> => {
  try {
    const { apiKey } = req.body;

    if (!apiKey) {
      res.status(400).json({
        success: false,
        message: 'Chave da API é obrigatória'
      });
      return;
    }

    // Testar a API do OpenAI
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      res.json({
        success: true,
        message: 'Chave da API do OpenAI válida!'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Chave da API do OpenAI inválida'
      });
    }
  } catch (error) {
    console.error('Erro ao testar configuração OpenAI:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
}; 