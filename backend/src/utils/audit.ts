import { pool } from '../config/database';

export interface AuditLog {
  user_id: number;
  action: string;
  description: string;
  table_name?: string;
  record_id?: number;
  old_values?: any;
  new_values?: any;
  ip_address?: string;
  user_agent?: string;
}

// Log de ação simples
export const logAction = async (
  userId: number | undefined,
  action: string,
  description: string,
  tableName?: string,
  recordId?: number,
  oldValues?: any,
  newValues?: any
): Promise<void> => {
  try {
    if (!userId) return;

    await pool.query(
      `INSERT INTO audit_logs 
       (user_id, action, description, table_name, record_id, old_values, new_values, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
      [
        userId,
        action,
        description,
        tableName || null,
        recordId || null,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null
      ]
    );
  } catch (error) {
    console.error('Erro ao registrar log de auditoria:', error);
  }
};

// Log de auditoria completo
export const createAuditLog = async (
  req: any,
  action: string,
  tableName: string,
  recordId: number,
  oldValues?: any,
  newValues?: any
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) return;

    const description = `${action} em ${tableName} (ID: ${recordId})`;
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent');

    await pool.query(
      `INSERT INTO audit_logs 
       (user_id, action, description, table_name, record_id, old_values, new_values, ip_address, user_agent, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
      [
        userId,
        action,
        description,
        tableName,
        recordId,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress,
        userAgent
      ]
    );
  } catch (error) {
    console.error('Erro ao criar log de auditoria:', error);
  }
};

// Buscar logs de auditoria
export const getAuditLogs = async (
  page: number = 1,
  limit: number = 50,
  userId?: number,
  action?: string,
  tableName?: string,
  startDate?: Date,
  endDate?: Date
): Promise<any> => {
  try {
    const offset = (page - 1) * limit;
    let query = `
      SELECT 
        al.id,
        al.action,
        al.description,
        al.table_name,
        al.record_id,
        al.old_values,
        al.new_values,
        al.ip_address,
        al.user_agent,
        al.created_at,
        u.name as user_name,
        u.email as user_email
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (userId) {
      query += ` AND al.user_id = $${params.length + 1}`;
      params.push(userId);
    }

    if (action) {
      query += ` AND al.action = $${params.length + 1}`;
      params.push(action);
    }

    if (tableName) {
      query += ` AND al.table_name = $${params.length + 1}`;
      params.push(tableName);
    }

    if (startDate) {
      query += ` AND al.created_at >= $${params.length + 1}`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND al.created_at <= $${params.length + 1}`;
      params.push(endDate);
    }

    query += ` ORDER BY al.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    const countResult = await pool.query('SELECT COUNT(*) FROM audit_logs');

    return {
      logs: result.rows,
      pagination: {
        page,
        limit,
        total: parseInt(countResult.rows[0].count),
        pages: Math.ceil(parseInt(countResult.rows[0].count) / limit)
      }
    };
  } catch (error) {
    console.error('Erro ao buscar logs de auditoria:', error);
    throw error;
  }
}; 