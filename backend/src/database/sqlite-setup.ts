import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.join(__dirname, '../../ceab_admin.db');

const createTables = async () => {
  const db = new sqlite3.Database(dbPath);

  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Tabela de usuários
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('admin', 'marketing', 'finance')),
          is_active BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Tabela de logs de auditoria
      db.run(`
        CREATE TABLE IF NOT EXISTS audit_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          action TEXT NOT NULL,
          table_name TEXT,
          record_id INTEGER,
          old_values TEXT,
          new_values TEXT,
          ip_address TEXT,
          user_agent TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Tabela de receitas
      db.run(`
        CREATE TABLE IF NOT EXISTS revenues (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          description TEXT NOT NULL,
          amount REAL NOT NULL,
          category TEXT,
          date DATE NOT NULL,
          created_by INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users(id)
        )
      `);

      // Tabela de despesas
      db.run(`
        CREATE TABLE IF NOT EXISTS expenses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          description TEXT NOT NULL,
          amount REAL NOT NULL,
          category TEXT,
          date DATE NOT NULL,
          created_by INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users(id)
        )
      `);

      // Tabela de posts de marketing
      db.run(`
        CREATE TABLE IF NOT EXISTS marketing_posts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          image_url TEXT,
          caption TEXT,
          hashtags TEXT,
          scheduled_date DATETIME,
          published_date DATETIME,
          status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'failed')),
          platforms TEXT DEFAULT '[]',
          created_by INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users(id)
        )
      `);

      // Tabela de configurações de redes sociais
      db.run(`
        CREATE TABLE IF NOT EXISTS social_media_config (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          platform TEXT NOT NULL,
          user_id INTEGER,
          access_token TEXT,
          refresh_token TEXT,
          expires_at DATETIME,
          is_active BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id),
          UNIQUE(platform, user_id)
        )
      `);

      // Tabela de configurações gerais do sistema
      db.run(`
        CREATE TABLE IF NOT EXISTS system_settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          key TEXT UNIQUE NOT NULL,
          value TEXT,
          description TEXT,
          is_encrypted BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Tabela para estados OAuth (segurança)
      db.run(`
        CREATE TABLE IF NOT EXISTS oauth_states (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          state TEXT UNIQUE NOT NULL,
          user_id INTEGER,
          platform TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Inserir usuário administrador padrão
      const bcrypt = require('bcryptjs');
      bcrypt.hash('admin123', 10).then((hashedPassword: string) => {
        db.run(`
          INSERT OR IGNORE INTO users (name, email, password, role) 
          VALUES (?, ?, ?, ?)
        `, ['Administrador', 'admin@ceab.com', hashedPassword, 'admin']);

        console.log('✅ Banco de dados SQLite configurado com sucesso!');
        console.log('👤 Usuário admin criado: admin@ceab.com / admin123');
        console.log(`📁 Arquivo do banco: ${dbPath}`);
        
        db.close((err) => {
          if (err) {
            reject(err);
          } else {
            resolve(true);
          }
        });
      });
    });
  });
};

createTables().catch(console.error); 