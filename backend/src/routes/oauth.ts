import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { 
  initiateFacebookAuth, 
  handleFacebookCallback,
  initiateInstagramAuth,
  handleInstagramCallback,
  disconnectSocialAccount,
  getSocialConnections
} from '../controllers/oauthController';

const router = express.Router();

// Facebook OAuth
router.get('/facebook/connect', authenticateToken, initiateFacebookAuth);
router.get('/facebook/callback', handleFacebookCallback); // Sem autenticação para callback

// Instagram OAuth
router.get('/instagram/connect', authenticateToken, initiateInstagramAuth);
router.get('/instagram/callback', handleInstagramCallback); // Sem autenticação para callback

// Verificar status das conexões
router.get('/connections', authenticateToken, getSocialConnections);

// Desconectar conta
router.post('/disconnect/:platform', authenticateToken, disconnectSocialAccount);

export default router; 