import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../types/auth';
import { UserRole } from '../types/user';

const JWT_SECRET = process.env['JWT_SECRET'] || 'your-secret-key';

// Middleware para autenticar token JWT
export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({ success: false, message: 'Token de acesso necessário' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role
    };
    next();
  } catch (error) {
    res.status(403).json({ success: false, message: 'Token inválido' });
  }
};

// Middleware para verificar roles específicas
export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Autenticação necessária' });
      return;
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      res.status(403).json({ success: false, message: 'Acesso negado' });
      return;
    }

    next();
  };
};

// Middleware para verificar se é admin
export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  requireRole([UserRole.ADMIN])(req, res, next);
};

// Middleware para verificar se é marketing ou admin
export const requireMarketing = (req: AuthRequest, res: Response, next: NextFunction): void => {
  requireRole([UserRole.ADMIN, UserRole.MARKETING])(req, res, next);
};

// Middleware para verificar se é finance ou admin
export const requireFinance = (req: AuthRequest, res: Response, next: NextFunction): void => {
  requireRole([UserRole.ADMIN, UserRole.FINANCE])(req, res, next);
}; 