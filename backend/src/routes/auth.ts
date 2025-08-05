import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query, run } from '../database/connection';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email e senha são obrigatórios'
      });
    }

    // Buscar usuário no banco
    const users = await query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }

    const user = users[0];

    // Verificar senha
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }

    // Gerar token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Endpoint para obter URL de autenticação do Facebook
router.get('/facebook', async (req, res) => {
  try {
    const facebookAppId = process.env.FACEBOOK_APP_ID;
    const redirectUri = process.env.FACEBOOK_REDIRECT_URI || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/facebook/callback`;
    
    if (!facebookAppId) {
      // Se não há App ID configurado, retornar URL de demonstração
      return res.json({ 
        url: 'https://www.facebook.com/',
        message: 'Facebook App ID não configurado. Redirecionando para a página do Facebook.'
      });
    }

    // Gerar state para segurança
    const crypto = require('crypto');
    const state = crypto.randomBytes(16).toString('hex');
    
    // Salvar state no banco (se houver usuário autenticado)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
        
        await run(
          'INSERT INTO oauth_states (state, user_id, platform, created_at) VALUES (?, ?, ?, datetime("now"))',
          [state, decoded.id, 'facebook']
        );
      } catch (error) {
        console.log('Token inválido, continuando sem salvar state');
      }
    }

    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${facebookAppId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `state=${state}&` +
      `scope=email,public_profile,pages_show_list,pages_read_engagement,pages_manage_posts`;

    res.json({ 
      url: authUrl,
      message: 'URL de autenticação do Facebook gerada com sucesso'
    });
  } catch (error) {
    console.error('Erro ao gerar URL do Facebook:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: 'Não foi possível gerar a URL de autenticação do Facebook'
    });
  }
});

// Endpoint para obter URL de autenticação do Instagram
router.get('/instagram', async (req, res) => {
  try {
    const facebookAppId = process.env.FACEBOOK_APP_ID;
    const redirectUri = process.env.INSTAGRAM_REDIRECT_URI || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/instagram/callback`;
    
    if (!facebookAppId) {
      // Se não há App ID configurado, retornar URL de demonstração
      return res.json({ 
        url: 'https://www.instagram.com/',
        message: 'Facebook App ID não configurado. Redirecionando para a página do Instagram.'
      });
    }

    // Gerar state para segurança
    const crypto = require('crypto');
    const state = crypto.randomBytes(16).toString('hex');
    
    // Salvar state no banco (se houver usuário autenticado)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
        
        await run(
          'INSERT INTO oauth_states (state, user_id, platform, created_at) VALUES (?, ?, ?, datetime("now"))',
          [state, decoded.id, 'instagram']
        );
      } catch (error) {
        console.log('Token inválido, continuando sem salvar state');
      }
    }

    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${facebookAppId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `state=${state}&` +
      `scope=instagram_basic,instagram_content_publish,pages_show_list`;

    res.json({ 
      url: authUrl,
      message: 'URL de autenticação do Instagram gerada com sucesso'
    });
  } catch (error) {
    console.error('Erro ao gerar URL do Instagram:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: 'Não foi possível gerar a URL de autenticação do Instagram'
    });
  }
});

export default router; 