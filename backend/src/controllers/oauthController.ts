import { Request, Response } from 'express';
import { AuthRequest } from '../types/auth';
import crypto from 'crypto';
import { query, run } from '../database/connection';

// Interfaces para tipar as respostas do Facebook Graph API
interface FacebookTokenResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
  refresh_token?: string;
}

interface FacebookUserResponse {
  id: string;
  name: string;
  email?: string;
}

interface FacebookAccountsResponse {
  data: Array<{
    id: string;
    name: string;
    access_token: string;
    category: string;
  }>;
}

// Função para criptografar tokens
const encryptToken = (token: string): string => {
  const algorithm = 'aes-256-cbc';
  const key = crypto.scryptSync(process.env.JWT_SECRET || 'default-secret', 'salt', 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(algorithm, key);
  let encrypted = cipher.update(token, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
};

// Função para descriptografar tokens
const decryptToken = (encryptedToken: string): string => {
  const algorithm = 'aes-256-cbc';
  const key = crypto.scryptSync(process.env.JWT_SECRET || 'default-secret', 'salt', 32);
  const [ivHex, encrypted] = encryptedToken.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipher(algorithm, key);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};

// Iniciar autenticação do Facebook
export const initiateFacebookAuth = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const facebookAppId = process.env.FACEBOOK_APP_ID;
    const redirectUri = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/facebook/callback`;
    
    if (!facebookAppId) {
      // Se não há App ID configurado, retornar URL de demonstração
      res.json({ 
        success: true, 
        authUrl: 'https://www.facebook.com/',
        message: 'Facebook App ID não configurado. Redirecionando para a página do Facebook.'
      });
      return;
    }

    // Gerar state para segurança
    const state = crypto.randomBytes(16).toString('hex');
    
    // Salvar state no banco
    await run(
      'INSERT INTO oauth_states (state, user_id, platform, created_at) VALUES (?, ?, ?, datetime("now"))',
      [state, req.user.id, 'facebook']
    );

    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${facebookAppId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `state=${state}&` +
      `scope=pages_show_list,pages_read_engagement,pages_manage_posts`;

    res.json({ 
      success: true, 
      authUrl 
    });
  } catch (error) {
    console.error('Erro ao iniciar autenticação Facebook:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro interno do servidor' 
    });
  }
};

// Callback do Facebook
export const handleFacebookCallback = async (req: Request, res: Response): Promise<void> => {
  try {
    const { code, state } = req.query;
    
    if (!code || !state) {
      res.status(400).json({ 
        success: false, 
        message: 'Código de autorização ou state inválido' 
      });
      return;
    }

    // Verificar state
    const stateResult = await query(
      'SELECT user_id FROM oauth_states WHERE state = ? AND platform = ? AND created_at > datetime("now", "-10 minutes")',
      [state, 'facebook']
    );

    if (stateResult.length === 0) {
      res.status(400).json({ 
        success: false, 
        message: 'State inválido ou expirado' 
      });
      return;
    }

    const userId = stateResult[0].user_id;
    const facebookAppId = process.env.FACEBOOK_APP_ID;
    const facebookAppSecret = process.env.FACEBOOK_APP_SECRET;
    const redirectUri = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/facebook/callback`;

    // Trocar código por token
    const tokenResponse = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: facebookAppId || '',
        client_secret: facebookAppSecret || '',
        code: code as string,
        redirect_uri: redirectUri
      })
    });

    if (!tokenResponse.ok) {
      res.status(400).json({ 
        success: false, 
        message: 'Erro ao obter token de acesso' 
      });
      return;
    }

    const tokenData = await tokenResponse.json() as FacebookTokenResponse;

    // Obter informações do usuário
    const userResponse = await fetch(`https://graph.facebook.com/me?access_token=${tokenData.access_token}`);
    const userData = await userResponse.json() as FacebookUserResponse;

    // Salvar conexão no banco
    await run(`
      INSERT OR REPLACE INTO social_media_config (platform, user_id, access_token, refresh_token, expires_at, is_active, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, datetime("now"))
    `, [
      'facebook',
      userId,
      encryptToken(tokenData.access_token),
      tokenData.refresh_token ? encryptToken(tokenData.refresh_token) : null,
      tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString() : null
    ]);

    // Limpar state usado
    await run('DELETE FROM oauth_states WHERE state = ?', [state]);

    res.json({ 
      success: true, 
      message: 'Conta do Facebook conectada com sucesso!',
      user: userData
    });
  } catch (error) {
    console.error('Erro no callback do Facebook:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro interno do servidor' 
    });
  }
};

// Iniciar autenticação do Instagram
export const initiateInstagramAuth = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const facebookAppId = process.env.FACEBOOK_APP_ID;
    const redirectUri = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/instagram/callback`;
    
    if (!facebookAppId) {
      // Se não há App ID configurado, retornar URL de demonstração
      res.json({ 
        success: true, 
        authUrl: 'https://www.instagram.com/',
        message: 'Facebook App ID não configurado. Redirecionando para a página do Instagram.'
      });
      return;
    }

    // Gerar state para segurança
    const state = crypto.randomBytes(16).toString('hex');
    
    // Salvar state no banco
    await run(
      'INSERT INTO oauth_states (state, user_id, platform, created_at) VALUES (?, ?, ?, datetime("now"))',
      [state, req.user.id, 'instagram']
    );

    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${facebookAppId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `state=${state}&` +
      `scope=instagram_basic,instagram_content_publish,pages_show_list`;

    res.json({ 
      success: true, 
      authUrl 
    });
  } catch (error) {
    console.error('Erro ao iniciar autenticação Instagram:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro interno do servidor' 
    });
  }
};

// Callback do Instagram
export const handleInstagramCallback = async (req: Request, res: Response): Promise<void> => {
  try {
    const { code, state } = req.query;
    
    if (!code || !state) {
      res.status(400).json({ 
        success: false, 
        message: 'Código de autorização ou state inválido' 
      });
      return;
    }

    // Verificar state
    const stateResult = await query(
      'SELECT user_id FROM oauth_states WHERE state = ? AND platform = ? AND created_at > datetime("now", "-10 minutes")',
      [state, 'instagram']
    );

    if (stateResult.length === 0) {
      res.status(400).json({ 
        success: false, 
        message: 'State inválido ou expirado' 
      });
      return;
    }

    const userId = stateResult[0].user_id;
    const facebookAppId = process.env.FACEBOOK_APP_ID;
    const facebookAppSecret = process.env.FACEBOOK_APP_SECRET;
    const redirectUri = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/instagram/callback`;

    // Trocar código por token
    const tokenResponse = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: facebookAppId || '',
        client_secret: facebookAppSecret || '',
        code: code as string,
        redirect_uri: redirectUri
      })
    });

    if (!tokenResponse.ok) {
      res.status(400).json({ 
        success: false, 
        message: 'Erro ao obter token de acesso' 
      });
      return;
    }

    const tokenData = await tokenResponse.json() as FacebookTokenResponse;

    // Obter contas do Instagram conectadas
    const accountsResponse = await fetch(
      `https://graph.facebook.com/v18.0/me/accounts?access_token=${tokenData.access_token}`
    );
    const accountsData = await accountsResponse.json() as FacebookAccountsResponse;

    // Salvar conexão no banco
    await run(`
      INSERT OR REPLACE INTO social_media_config (platform, user_id, access_token, refresh_token, expires_at, is_active, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, datetime("now"))
    `, [
      'instagram',
      userId,
      encryptToken(tokenData.access_token),
      tokenData.refresh_token ? encryptToken(tokenData.refresh_token) : null,
      tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString() : null
    ]);

    // Limpar state usado
    await run('DELETE FROM oauth_states WHERE state = ?', [state]);

    res.json({ 
      success: true, 
      message: 'Conta do Instagram conectada com sucesso!',
      accounts: accountsData.data
    });
  } catch (error) {
    console.error('Erro no callback do Instagram:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro interno do servidor' 
    });
  }
};

// Verificar status das conexões sociais
export const getSocialConnections = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;

    const result = await query(
      'SELECT platform, is_active, expires_at FROM social_media_config WHERE user_id = ?',
      [userId]
    );

    const connections = result.map(row => ({
      platform: row.platform,
      isConnected: row.is_active === 1,
      expiresAt: row.expires_at
    }));

    res.json({ 
      success: true, 
      data: connections 
    });
  } catch (error) {
    console.error('Erro ao buscar conexões sociais:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro interno do servidor' 
    });
  }
};

// Desconectar conta social
export const disconnectSocialAccount = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { platform } = req.params;
    const userId = req.user.id;

    const result = await run(
      'UPDATE social_media_config SET is_active = 0, updated_at = datetime("now") WHERE platform = ? AND user_id = ?',
      [platform, userId]
    );

    if (result.changes === 0) {
      res.status(404).json({ 
        success: false, 
        message: 'Conta não encontrada' 
      });
      return;
    }

    res.json({ 
      success: true, 
      message: `Conta do ${platform} desconectada com sucesso!` 
    });
  } catch (error) {
    console.error('Erro ao desconectar conta:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro interno do servidor' 
    });
  }
}; 