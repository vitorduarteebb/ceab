import { pool } from '../config/database';
import bcrypt from 'bcryptjs';

const setupDatabase = async (): Promise<void> => {
  try {
    console.log('🚀 Iniciando configuração do banco de dados...');

    // Criar tabela de usuários
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'marketing',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Criar tabela de transações financeiras
    await pool.query(`
      CREATE TABLE IF NOT EXISTS financial_transactions (
        id SERIAL PRIMARY KEY,
        type VARCHAR(50) NOT NULL CHECK (type IN ('income', 'expense')),
        amount DECIMAL(10,2) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        date DATE NOT NULL,
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Criar tabela de posts de redes sociais
    await pool.query(`
      CREATE TABLE IF NOT EXISTS social_media_posts (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        image_url TEXT,
        caption TEXT,
        hashtags TEXT[],
        platforms TEXT[] NOT NULL,
        status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled', 'failed')),
        scheduled_date TIMESTAMP,
        published_date TIMESTAMP,
        published_ids JSONB,
        engagement_stats JSONB,
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Criar tabela de logs de auditoria
    await pool.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        action VARCHAR(100) NOT NULL,
        description TEXT,
        table_name VARCHAR(100),
        record_id INTEGER,
        old_values JSONB,
        new_values JSONB,
        ip_address VARCHAR(45),
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Criar índices para melhor performance
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_financial_transactions_type ON financial_transactions(type)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_financial_transactions_date ON financial_transactions(date)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_social_media_posts_status ON social_media_posts(status)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_social_media_posts_scheduled_date ON social_media_posts(scheduled_date)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at)');

    console.log('✅ Tabelas criadas com sucesso!');

    // Verificar se já existe um usuário admin
    const adminCheck = await pool.query('SELECT id FROM users WHERE role = $1', ['admin']);
    
    if (adminCheck.rows.length === 0) {
      console.log('👤 Criando usuário administrador padrão...');
      
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash('admin123', saltRounds);
      
      await pool.query(`
        INSERT INTO users (name, email, password, role, is_active)
        VALUES ($1, $2, $3, $4, $5)
      `, [
        'Administrador',
        'admin@ceab.com',
        hashedPassword,
        'admin',
        true
      ]);
      
      console.log('✅ Usuário administrador criado!');
      console.log('📧 Email: admin@ceab.com');
      console.log('🔑 Senha: admin123');
    } else {
      console.log('ℹ️  Usuário administrador já existe');
    }

    console.log('🎉 Configuração do banco de dados concluída!');
  } catch (error) {
    console.error('❌ Erro na configuração do banco:', error);
    throw error;
  } finally {
    await pool.end();
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  setupDatabase()
    .then(() => {
      console.log('✅ Script executado com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro na execução do script:', error);
      process.exit(1);
    });
}

export { setupDatabase }; 