import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../types/auth';

const JWT_SECRET = process.env['JWT_SECRET'] || 'your-secret-key';

// Usuário demo para demonstração
const DEMO_USER = {
  id: 1,
  name: 'Administrador',
  email: 'admin@ceab.com',
  role: 'admin',
  is_active: true
};

// Login
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validações básicas
    if (!email || !password) {
      res.status(400).json({ 
        success: false, 
        message: 'Email e senha são obrigatórios' 
      });
      return;
    }

    // Verificar se é o usuário demo
    if (email === DEMO_USER.email && password === 'admin123') {
      // Gerar token JWT
      const token = jwt.sign(
        {
          id: DEMO_USER.id,
          name: DEMO_USER.name,
          email: DEMO_USER.email,
          role: DEMO_USER.role
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'Login realizado com sucesso',
        data: {
          user: {
            id: DEMO_USER.id,
            name: DEMO_USER.name,
            email: DEMO_USER.email,
            role: DEMO_USER.role
          },
          token
        }
      });
    } else {
      res.status(401).json({ 
        success: false, 
        message: 'Email ou senha incorretos' 
      });
    }
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro interno do servidor' 
    });
  }
};

// Registro de usuários (apenas admin)
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role } = req.body;

    // Validações básicas
    if (!name || !email || !password || !role) {
      res.status(400).json({
        success: false,
        message: 'Nome, email, senha e role são obrigatórios'
      });
      return;
    }

    // Validar email único
    if (email === DEMO_USER.email) {
      res.status(400).json({
        success: false,
        message: 'Email já está em uso'
      });
      return;
    }

    // Validar role
    const validRoles = ['admin', 'marketing', 'finance'];
    if (!validRoles.includes(role)) {
      res.status(400).json({
        success: false,
        message: 'Role inválida. Use: admin, marketing ou finance'
      });
      return;
    }

    // Em modo demo, simular criação de usuário
    const newUser = {
      id: Math.floor(Math.random() * 1000) + 2, // ID único
      name,
      email,
      role,
      is_active: true
    };

    res.status(201).json({
      success: true,
      message: 'Usuário criado com sucesso',
      data: {
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role
        }
      }
    });
  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Perfil do usuário
export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ 
        success: false, 
        message: 'Usuário não autenticado' 
      });
      return;
    }

    res.json({
      success: true,
      data: req.user
    });
  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro interno do servidor' 
    });
  }
};

// Alterar senha (desabilitado em modo demo)
export const changePassword = async (_req: AuthRequest, res: Response): Promise<void> => {
  res.status(403).json({
    success: false,
    message: 'Alteração de senha desabilitada em modo demonstração'
  });
}; 