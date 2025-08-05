import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';

// Importar rotas
import authRoutes from './routes/auth';
import settingsRoutes from './routes/settings';
import oauthRoutes from './routes/oauth';
// import marketingRoutes from './routes/marketing';
// import financeRoutes from './routes/finance';
// import userRoutes from './routes/users';

// Importar middleware
import { authenticateToken } from './middleware/auth';

// Configurar variáveis de ambiente
dotenv.config();

const app = express();
const PORT = process.env['PORT'] || 3001;

// Middleware de segurança
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // limite de 100 requests por IP
  message: 'Muitas requisições deste IP, tente novamente mais tarde.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Middleware CORS
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Middleware para tratar requisições OPTIONS
app.options('*', cors());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (_req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Rota de demonstração (sem banco de dados)
app.get('/api/demo', (_req, res) => {
  res.json({
    success: true,
    message: 'Sistema CEAB funcionando em modo demonstração!',
    features: [
      'Frontend React funcionando',
      'Backend Node.js funcionando',
      'APIs configuradas',
      'Interface pronta para uso'
    ],
    nextSteps: [
      'Configurar PostgreSQL',
      'Executar setup-db',
      'Configurar APIs de redes sociais',
      'Configurar OpenAI para IA'
    ]
  });
});

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/oauth', oauthRoutes);
// app.use('/api/marketing', authenticateToken, marketingRoutes);
// app.use('/api/finance', authenticateToken, financeRoutes);
// app.use('/api/users', authenticateToken, userRoutes);

// Rota para validação de token
app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  res.json({ 
    success: true, 
    data: req.user 
  });
});

// Middleware de tratamento de erros
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Erro não tratado:', err);
  
  res.status(500).json({
    success: false,
    error: 'Erro interno do servidor',
    message: process.env['NODE_ENV'] === 'development' ? err.message : undefined
  });
});

// Rota 404
app.use('*', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Rota não encontrada'
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 Ambiente: ${process.env['NODE_ENV'] || 'development'}`);
  console.log(`🔗 URL: http://localhost:${PORT}`);
  console.log(`🎯 Modo: Demonstração (sem banco de dados)`);
  console.log(`📱 Frontend: http://localhost:3000`);
});

export default app; 