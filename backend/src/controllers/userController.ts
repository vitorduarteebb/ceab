import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/database';
import { AuthRequest } from '../types/auth';
import { UserRole } from '../types/user';
import { logAction } from '../utils/audit';

// Buscar todos os usuários
export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = `
      SELECT id, name, email, role, is_active, created_at, updated_at
      FROM users
      WHERE 1=1
    `;
    const params: any[] = [];

    if (role) {
      query += ` AND role = $${params.length + 1}`;
      params.push(role);
    }

    if (search) {
      query += ` AND (name ILIKE $${params.length + 1} OR email ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(Number(limit), offset);

    const result = await pool.query(query, params);
    const countResult = await pool.query('SELECT COUNT(*) FROM users');

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: parseInt(countResult.rows[0].count),
        pages: Math.ceil(parseInt(countResult.rows[0].count) / Number(limit))
      }
    });
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor' });
  }
};

// Buscar usuário por ID
export const getUserById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, message: 'Usuário não encontrado' });
      return;
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor' });
  }
};

// Criar novo usuário
export const createUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, role } = req.body;

    // Validações
    if (!name || !email || !password || !role) {
      res.status(400).json({ success: false, message: 'Todos os campos são obrigatórios' });
      return;
    }

    if (!Object.values(UserRole).includes(role)) {
      res.status(400).json({ success: false, message: 'Role inválida' });
      return;
    }

    // Verificar se email já existe
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      res.status(400).json({ success: false, message: 'Email já cadastrado' });
      return;
    }

    // Hash da senha
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Criar usuário
    const result = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, is_active, created_at',
      [name, email, hashedPassword, role]
    );

    // Log da ação
    await logAction(req.user?.id, 'user_created', `Usuário criado: ${name} (${email})`);

    res.status(201).json({
      success: true,
      message: 'Usuário criado com sucesso',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor' });
  }
};

// Atualizar usuário
export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, email, role, is_active } = req.body;

    // Verificar se usuário existe
    const existingUser = await pool.query('SELECT id FROM users WHERE id = $1', [id]);
    if (existingUser.rows.length === 0) {
      res.status(404).json({ success: false, message: 'Usuário não encontrado' });
      return;
    }

    // Verificar se email já existe (exceto para o próprio usuário)
    if (email) {
      const emailCheck = await pool.query('SELECT id FROM users WHERE email = $1 AND id != $2', [email, id]);
      if (emailCheck.rows.length > 0) {
        res.status(400).json({ success: false, message: 'Email já cadastrado' });
        return;
      }
    }

    // Atualizar usuário
    const result = await pool.query(
      `UPDATE users 
       SET name = COALESCE($1, name), 
           email = COALESCE($2, email), 
           role = COALESCE($3, role), 
           is_active = COALESCE($4, is_active),
           updated_at = NOW()
       WHERE id = $5 
       RETURNING id, name, email, role, is_active, created_at, updated_at`,
      [name, email, role, is_active, id]
    );

    // Log da ação
    await logAction(req.user?.id, 'user_updated', `Usuário atualizado: ${result.rows[0].name}`);

    res.json({
      success: true,
      message: 'Usuário atualizado com sucesso',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor' });
  }
};

// Deletar usuário
export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Verificar se usuário existe
    const existingUser = await pool.query('SELECT name FROM users WHERE id = $1', [id]);
    if (existingUser.rows.length === 0) {
      res.status(404).json({ success: false, message: 'Usuário não encontrado' });
      return;
    }

    // Não permitir deletar o próprio usuário
    if (req.user?.id === parseInt(id)) {
      res.status(400).json({ success: false, message: 'Não é possível deletar seu próprio usuário' });
      return;
    }

    // Deletar usuário
    await pool.query('DELETE FROM users WHERE id = $1', [id]);

    // Log da ação
    await logAction(req.user?.id, 'user_deleted', `Usuário deletado: ${existingUser.rows[0].name}`);

    res.json({
      success: true,
      message: 'Usuário deletado com sucesso'
    });
  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor' });
  }
};

// Atualizar role do usuário
export const updateUserRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!Object.values(UserRole).includes(role)) {
      res.status(400).json({ success: false, message: 'Role inválida' });
      return;
    }

    const result = await pool.query(
      'UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2 RETURNING id, name, email, role',
      [role, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, message: 'Usuário não encontrado' });
      return;
    }

    // Log da ação
    await logAction(req.user?.id, 'user_role_updated', `Role atualizada para ${role}: ${result.rows[0].name}`);

    res.json({
      success: true,
      message: 'Role atualizada com sucesso',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar role:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor' });
  }
};

// Alterar senha do usuário
export const changeUserPassword = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      res.status(400).json({ success: false, message: 'Senha deve ter pelo menos 6 caracteres' });
      return;
    }

    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const result = await pool.query(
      'UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2 RETURNING id, name, email',
      [hashedPassword, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, message: 'Usuário não encontrado' });
      return;
    }

    // Log da ação
    await logAction(req.user?.id, 'user_password_changed', `Senha alterada para: ${result.rows[0].name}`);

    res.json({
      success: true,
      message: 'Senha alterada com sucesso'
    });
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor' });
  }
};

// Estatísticas de usuários
export const getUserStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const statsResult = await pool.query(`
      SELECT 
        role,
        COUNT(*) as count,
        COUNT(CASE WHEN is_active = true THEN 1 END) as active_count
      FROM users 
      GROUP BY role
    `);

    const totalResult = await pool.query('SELECT COUNT(*) as total FROM users');
    const activeResult = await pool.query('SELECT COUNT(*) as active FROM users WHERE is_active = true');

    const stats = {
      total: parseInt(totalResult.rows[0].total),
      active: parseInt(activeResult.rows[0].active),
      byRole: statsResult.rows
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas de usuários:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor' });
  }
}; 